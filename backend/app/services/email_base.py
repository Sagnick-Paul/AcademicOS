from __future__ import annotations

from abc import ABC, abstractmethod

class BaseEmailService(ABC):
    """Abstract base class for email delivery providers.

    Implementations should handle the actual transport (SMTP, API, etc.).
    """
    @abstractmethod
    async def send_email(self, to_email: str, subject: str, body: str) -> None:
        """Send an email to the specified recipient.

        Raises:
            EmailDeliveryError: if the email fails to send.
        """
        pass

class EmailDeliveryError(Exception):
    """Raised when the email provider fails to deliver a message."""
    pass
