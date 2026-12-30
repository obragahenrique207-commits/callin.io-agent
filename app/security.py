import hmac
from fastapi import Header, HTTPException
from .config import settings


def authorize(authorization, expected):
    if not expected or not authorization or not hmac.compare_digest(
        authorization.encode(), ("Bearer " + expected).encode()
    ):
        raise HTTPException(401, "Credencial inválida")


def tool_access(authorization: str | None = Header(default=None)):
    authorize(authorization, settings().tool_api_key)


def admin_access(authorization: str | None = Header(default=None)):
    authorize(authorization, settings().admin_api_key)
