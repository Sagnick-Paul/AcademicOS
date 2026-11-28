"""Authentication service.

All authentication logic lives here: registration, credential check,
token issuance, and current-user lookup. Endpoints are thin wrappers
that translate domain exceptions to HTTP errors and ORM objects to
response schemas.

The flow is always:

    Endpoint → AuthService → UserRepository → Database

Endpoints must not call the repository directly, and the service must
not raise ``HTTPException`` (domain exceptions only).
"""
from __future__ import annotations

import hashlib
import secrets
from datetime import datetime, timedelta, timezone
from uuid import UUID

from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings
from app.core.security import (
    create_access_token,
    hash_password,
    verify_password,
    verify_token,
)
from app.core.security import InvalidTokenError
from app.db.models.user import User
from app.db.repositories.user_repository import UserRepository
from app.db.repositories.password_reset_repository import PasswordResetRepository
from app.db.repositories.rate_limit_repository import RateLimitRepository
from app.schemas.auth import LoginRequest, TokenResponse
from app.schemas.user import UserCreate
from app.services.email_base import BaseEmailService
from app.services.exceptions import (
    EmailAlreadyExistsError,
    InactiveUserError,
    InvalidCredentialsError,
    InvalidResetTokenError,
    RateLimitExceededError,
)

# Pre-computed bcrypt hash of an arbitrary value used to keep response
# times constant on the unknown-email path of ``authenticate``. Without
# this, an attacker could enumerate registered emails by timing the
# difference between "no bcrypt run" (unknown email) and "bcrypt run"
# (known email).
_DUMMY_HASH = hash_password("not-a-real-password-1234567890")


class AuthService:
    """Encapsulates registration, authentication, and current-user lookup."""

    def __init__(
        self,
        session: AsyncSession,
        email_service: BaseEmailService,
        settings: Settings,
    ) -> None:
        self.session = session
        self.settings = settings
        self.email_service = email_service
        self.user_repo = UserRepository(session)
        self.reset_repo = PasswordResetRepository(session)
        self.rate_limit_repo = RateLimitRepository(session)

    # ---------- Registration ----------

    async def register(self, payload: UserCreate) -> User:
        """Create a new user.

        Raises:
            EmailAlreadyExistsError: the email is already in use.
                Caught at the unique-constraint level so concurrent
                registrations don't slip through a check-then-insert race.
        """
        user = User(
            full_name=payload.full_name,
            email=payload.email,
            hashed_password=hash_password(payload.password),
        )
        try:
            return await self.user_repo.create(user)
        except IntegrityError as exc:
            await self.session.rollback()
            raise EmailAlreadyExistsError(
                f"Email {payload.email!r} is already registered"
            ) from exc

    # ---------- Authentication ----------

    async def authenticate(self, email: str, password: str) -> User:
        """Verify email + password and return the active user.

        Raises:
            InvalidCredentialsError: unknown email or wrong password.
                The two cases are deliberately indistinguishable to the
                caller to prevent email enumeration.
            InactiveUserError: credentials are valid but the account is
                disabled.
        """
        user = await self.user_repo.get_by_email(email)

        if user is None:
            # Equalize timing with the known-email path. The result is
            # discarded; only the wall-clock cost matters.
            verify_password(password, _DUMMY_HASH)
            raise InvalidCredentialsError("Invalid email or password")

        if not verify_password(password, user.hashed_password):
            raise InvalidCredentialsError("Invalid email or password")

        if not user.is_active:
            raise InactiveUserError("Account is inactive")

        return user

    async def login(self, payload: LoginRequest) -> TokenResponse:
        """Authenticate and issue a bearer token."""
        user = await self.authenticate(payload.email, payload.password)
        # Use current token_version to ensure the token is valid relative to the user's current state
        token = create_access_token(subject=user.id, token_version=user.token_version)
        return TokenResponse(access_token=token)

    # ---------- Current user ----------

    async def get_user_by_token(self, token: str) -> User:
        """Resolve a JWT to its owning user.

        Raises:
            InvalidTokenError: the token is malformed, has a bad
                signature, is expired, or refers to a user that no
                longer exists. ``ExpiredTokenError`` is a subclass and
                will be caught by handlers looking specifically for it.
        """
        claims = verify_token(token)  # raises InvalidTokenError / ExpiredTokenError

        sub = claims.get("sub")
        if not sub:
            raise InvalidTokenError("Token missing subject claim")

        try:
            user_id = UUID(str(sub))
        except (ValueError, TypeError) as exc:
            raise InvalidTokenError("Token subject is not a valid UUID") from exc

        user = await self.user_repo.get_by_id(user_id)
        if user is None:
            raise InvalidTokenError("User no longer exists")

        # Verify token version for global session invalidation
        tv = claims.get("tv")
        if tv is None or tv != user.token_version:
            raise InvalidTokenError("Session has been invalidated")

        return user

    # ---------- Password Reset ----------

    async def request_password_reset(self, email: str) -> None:
        """Initiate a password reset flow for the given email.

        Returns:
            None. Always returns success to prevent email enumeration.

        Raises:
            RateLimitExceededError: too many reset requests for this email.
        """
        # 1. Rate limiting
        # Window: 1 hour, Max: 3 requests
        count = await self.rate_limit_repo.count_requests(
            identifier=email,
            request_type="forgot_password_email",
            window_seconds=3600,
        )
        if count >= 3:
            raise RateLimitExceededError("Too many reset requests. Please try again later.")

        # Record the attempt (regardless of whether user exists)
        await self.rate_limit_repo.record_request(email, "forgot_password_email")

        # 2. User lookup
        user = await self.user_repo.get_by_email(email)
        if user is None:
            return  # Silent return to prevent enumeration

        # 3. Token generation
        # Generate a cryptographically secure opaque token
        token = secrets.token_urlsafe(32)
        # Hash it for storage
        token_hash = hashlib.sha256(token.encode()).hexdigest()

        # 4. Storage
        # Invalidate any previous tokens for this user
        await self.reset_repo.invalidate_all_for_user(user.id)

        # Create new reset record
        # Duration: 30 minutes
        expires_at = datetime.now(timezone.utc) + timedelta(minutes=30)
        from app.db.models.password_reset import PasswordReset
        reset_record = PasswordReset(
            user_id=user.id,
            token_hash=token_hash,
            expires_at=expires_at,
        )
        self.session.add(reset_record)
        await self.session.flush()

        # 5. Email dispatch
        reset_link = f"{self.settings.FRONTEND_BASE_URL}/reset-password?token={token}"
        await self.email_service.send_password_reset(user.email, reset_link)

    async def reset_password(self, token: str, new_password: str) -> None:
        """Complete the password reset process.

        Raises:
            InvalidResetTokenError: token is invalid, expired, or used.
        """
        # 1. Token validation
        token_hash = hashlib.sha256(token.encode()).hexdigest()
        reset_record = await self.reset_repo.get_by_token_hash(token_hash)

        if not reset_record:
            raise InvalidResetTokenError("Invalid or missing reset token")

        if reset_record.used_at is not None:
            raise InvalidResetTokenError("This reset link has already been used")

        if datetime.now(timezone.utc) > reset_record.expires_at:
            raise InvalidResetTokenError("This reset link has expired")

        user = await self.user_repo.get_by_id(reset_record.user_id)
        if not user:
            raise InvalidResetTokenError("Associated user not found")

        # 2. Password update
        user.hashed_password = hash_password(new_password)

        # 3. Session invalidation
        # Increment token_version to invalidate all existing JWTs
        user.token_version += 1

        # 4. Token invalidation
        # Mark the reset token as used
        from datetime import timezone
        reset_record.used_at = datetime.now(timezone.utc)

        # Commit as atomic unit
        await self.session.flush()
