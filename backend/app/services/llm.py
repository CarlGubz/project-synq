"""Provider-agnostic LLM client for any OpenAI-compatible chat endpoint.

Default is Gemini 2.5 Flash-Lite (Google's OpenAI-compatible endpoint). DeepSeek and Qwen use the same
protocol, so switching is a three-line .env change. Every caller must work without the LLM: `chat_json`
returns None when no key is set or the call fails, and callers fall back to deterministic behaviour.
"""
import json
import logging
import re

from app.config import get_settings
from app.services.http import client

log = logging.getLogger(__name__)


def llm_enabled() -> bool:
    return bool(get_settings().llm_api_key)


def _parse_json(text: str) -> dict | None:
    text = re.sub(r"^```(?:json)?\s*|\s*```$", "", text.strip())
    try:
        data = json.loads(text)
    except json.JSONDecodeError:
        m = re.search(r"\{.*\}", text, re.S)
        if not m:
            return None
        try:
            data = json.loads(m.group(0))
        except json.JSONDecodeError:
            return None
    return data if isinstance(data, dict) else None


def chat_json(system: str, user: str, *, max_tokens: int = 500) -> dict | None:
    s = get_settings()
    if not s.llm_api_key:
        return None
    try:
        with client(s.llm_timeout_seconds) as c:
            r = c.post(
                f"{s.llm_base_url.rstrip('/')}/chat/completions",
                headers={"Authorization": f"Bearer {s.llm_api_key}"},
                json={
                    "model": s.llm_model,
                    "messages": [{"role": "system", "content": system}, {"role": "user", "content": user}],
                    "temperature": 0.3,
                    "max_tokens": max_tokens,
                    "response_format": {"type": "json_object"},
                },
            )
            r.raise_for_status()
            return _parse_json(r.json()["choices"][0]["message"]["content"])
    except Exception as exc:  # network, quota, malformed payload: never break the endpoint
        log.warning("LLM call failed: %s", exc)
        return None
