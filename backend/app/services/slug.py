import secrets
from collections.abc import Callable

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Poll


def make_slug(length: int = 10) -> str:
    return secrets.token_urlsafe(8).replace("_", "").replace("-", "")[:length]


async def generate_unique_slug(
    session: AsyncSession,
    length: int = 10,
    make: Callable[[int], str] = make_slug,
) -> str:
    for _ in range(100):
        slug = make(length)
        if len(slug) < length:
            continue
        existing = await session.scalar(select(Poll.id).where(Poll.slug == slug))
        if existing is None:
            return slug
    raise RuntimeError("Could not generate a unique poll slug")
