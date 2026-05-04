import uuid
from datetime import UTC, datetime, timedelta
from typing import Literal

from jose import JWTError, jwt
from passlib.context import CryptContext

from app.core.config import get_settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

TokenType = Literal["access", "refresh"]


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)


def create_token(
    subject: str,
    token_type: TokenType,
    expires_delta: timedelta | None = None,
) -> tuple[str, str, datetime]:
    """Create a JWT and return (token, jti, expires_at)."""
    settings = get_settings()
    now = datetime.now(UTC)

    if expires_delta is None:
        expires_delta = (
            timedelta(minutes=settings.access_token_expires_minutes)
            if token_type == "access"
            else timedelta(days=settings.refresh_token_expires_days)
        )

    expires_at = now + expires_delta
    jti = str(uuid.uuid4())

    payload = {
        "sub": subject,
        "type": token_type,
        "jti": jti,
        "iat": int(now.timestamp()),
        "exp": int(expires_at.timestamp()),
    }
    token = jwt.encode(payload, settings.jwt_secret, algorithm=settings.jwt_algorithm)
    return token, jti, expires_at


def decode_token(token: str) -> dict:
    """Decode a JWT, raising JWTError on failure."""
    settings = get_settings()
    return jwt.decode(token, settings.jwt_secret, algorithms=[settings.jwt_algorithm])


__all__ = [
    "JWTError",
    "create_token",
    "decode_token",
    "hash_password",
    "verify_password",
]
