"""Recepção mínima de eventos pós-chamada sem armazenar transcrições."""
import hashlib
import hmac
import json

from fastapi import HTTPException, Request

MAX_EVENT_BYTES = 32768


def token_matches(provided: str, expected: str) -> bool:
    return bool(expected and provided and hmac.compare_digest(provided.encode(), expected.encode()))


async def read_event_body(request: Request) -> bytes:
    if request.headers.get("content-type", "").split(";", 1)[0].strip().lower() != "application/json":
        raise HTTPException(415, "Envie application/json")
    body = bytearray()
    async for chunk in request.stream():
        if len(body) + len(chunk) > MAX_EVENT_BYTES:
            raise HTTPException(413, "Evento muito grande")
        body.extend(chunk)
    return bytes(body)


def event_fingerprint(body: bytes) -> str:
    def reject_constant(value):
        raise ValueError(value)

    try:
        payload = json.loads(body, parse_constant=reject_constant)
        if not isinstance(payload, dict) or not payload:
            raise ValueError("Objeto JSON necessário")
        candidates = [payload]
        if isinstance(payload.get("data"), dict):
            candidates.append(payload["data"])
        identity = None
        for item in candidates:
            for key in ("call_id", "callId", "conversation_id", "conversationId", "id"):
                value = item.get(key)
                if isinstance(value, str) and 0 < len(value) <= 256:
                    identity = "call:" + value
                    break
            if identity:
                break
        if identity is None:
            identity = "body:" + json.dumps(payload, sort_keys=True, separators=(",", ":"), ensure_ascii=True)
        return hashlib.sha256(identity.encode()).hexdigest()
    except (ValueError, UnicodeError, RecursionError) as exc:
        raise HTTPException(422, "Evento JSON inválido") from exc
