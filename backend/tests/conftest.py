import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine
from sqlalchemy.pool import StaticPool

from app.database import Base, get_session
from app.main import app


@pytest_asyncio.fixture
async def session_maker():
    engine = create_async_engine(
        "sqlite+aiosqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    maker = async_sessionmaker(engine, expire_on_commit=False)
    try:
        yield maker
    finally:
        await engine.dispose()


@pytest_asyncio.fixture
async def session(session_maker):
    async with session_maker() as db:
        yield db


@pytest_asyncio.fixture
async def client(session_maker):
    async def override_get_session():
        async with session_maker() as db:
            yield db

    app.dependency_overrides[get_session] = override_get_session
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as test_client:
        yield test_client
    app.dependency_overrides.clear()


async def create_poll(client: AsyncClient, title: str = "June Forum Date") -> dict:
    payload = {
        "title": title,
        "created_by_name": "Zack",
        "slots": [
            {"date": "2026-06-01", "block": "AM"},
            {"date": "2026-06-01", "block": "PM"},
            {"date": "2026-06-03", "block": "AM"},
        ],
        "creator_votes": [
            {"date": "2026-06-01", "block": "AM", "choice": "yes"},
            {"date": "2026-06-03", "block": "AM", "choice": "if_need_be"},
        ],
    }
    response = await client.post("/api/polls", json=payload)
    assert response.status_code == 201, response.text
    return response.json()

