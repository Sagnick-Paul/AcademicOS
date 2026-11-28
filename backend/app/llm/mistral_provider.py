from __future__ import annotations
from typing import List, Optional
import os

from mistralai.client import Mistral
from app.llm.base import BaseLLMProvider
from app.llm.schemas import LLMRequest, LLMResponse
from app.core.config import settings
from app.llm.exceptions import (
    LLMConfigurationError,
    LLMProviderUnavailable,
    LLMRequestRejected,
    LLMResponseInvalid,
)

class MistralLLMProvider(BaseLLMProvider):
    """Mistral AI implementation of the BaseLLMProvider."""

    def __init__(self) -> None:
        self.api_key = settings.MISTRAL_API_KEY
        if not self.api_key:
            raise LLMConfigurationError("MISTRAL_API_KEY is not configured; cannot use MistralLLMProvider.")

        self.client = Mistral(api_key=self.api_key)
        self.model = settings.LLM_MODEL

    async def generate(self, request: LLMRequest) -> LLMResponse:
        try:
            # Mistral client is synchronous by default in some versions,
            # but the la-latest client supports async calls.
            # We wrap in async as per BaseLLMProvider.

            # Prepare messages from request
            messages = []
            for msg in request.messages:
                messages.append({
                    "role": msg.role,
                    "content": msg.content
                })

            chat_response = self.client.chat.complete(
                model=self.model,
                messages=messages,
            )

            if not chat_response.choices or not chat_response.choices[0].message.content:
                raise LLMResponseInvalid("Empty response from Mistral API")

            prompt_tokens = getattr(chat_response.usage, "prompt_tokens", None) if hasattr(chat_response, "usage") and chat_response.usage else None
            completion_tokens = getattr(chat_response.usage, "completion_tokens", None) if hasattr(chat_response, "usage") and chat_response.usage else None

            return LLMResponse(
                text=chat_response.choices[0].message.content,
                model=self.model,
                prompt_tokens=prompt_tokens,
                completion_tokens=completion_tokens,
            )

        except Exception as exc:
            # Map Mistral exceptions to internal exceptions
            error_msg = str(exc).lower()
            if "auth" in error_msg or "api key" in error_msg:
                raise LLMConfigurationError(f"Mistral authentication failed: {exc}")
            if "rate limit" in error_msg or "429" in error_msg:
                raise LLMProviderUnavailable(f"Mistral API rate limit reached: {exc}")
            if "forbidden" in error_msg or "403" in error_msg:
                raise LLMRequestRejected(f"Mistral request rejected: {exc}")

            raise LLMResponseInvalid(f"Unexpected error from Mistral API: {exc}")
