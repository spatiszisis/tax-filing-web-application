from datetime import UTC, datetime

import redis.asyncio as redis

from app.core.config import get_settings

_client: redis.Redis | None = None


def get_redis() -> redis.Redis:
    """Lazy-initialised async Redis client."""
    global _client
    if _client is None:
        settings = get_settings()
        _client = redis.from_url(settings.redis_url, decode_responses=True)
    return _client


def set_redis_client(client: redis.Redis) -> None:
    """Used by tests to inject fakeredis."""
    global _client
    _client = client


def _bl_key(token_type: str, jti: str) -> str:
    return f"bl:{token_type}:{jti}"


async def blacklist_token(token_type: str, jti: str, expires_at: datetime) -> None:
    """Add a token's jti to the blacklist with a TTL matching its remaining lifetime."""
    client = get_redis()
    ttl = max(int((expires_at - datetime.now(UTC)).total_seconds()), 1)
    await client.setex(_bl_key(token_type, jti), ttl, "1")


async def is_blacklisted(token_type: str, jti: str) -> bool:
    client = get_redis()
    return await client.exists(_bl_key(token_type, jti)) == 1
