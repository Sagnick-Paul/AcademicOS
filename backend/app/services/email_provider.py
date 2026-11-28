from __future__ import annotations

import logging
from app.services.email_base import BaseEmailService, EmailDeliveryError

logger = logging.getLogger(__name__)

class MockEmailProvider(BaseEmailService):
    """Development-only email provider that logs messages to the console.

    Raw reset tokens are logged only in development/test environments.
    """
    async def send_email(self, to_email: str, subject: str, body: str) -> None:
        # In a real production provider, this would call a transactional email API.
        # Here, we log the output clearly as a mock action.
        logger.info(
            "\n"
            "================================================================================\n"
            "📧 [MOCK EMAIL SENT]\n"
            "To: %s\n"
            "Subject: %s\n"
            "Body:\n%s\n"
            "================================================================================\n",
            to_email, subject, body
        )
