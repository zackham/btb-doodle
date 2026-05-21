from datetime import date

import pytest
from sqlalchemy.exc import IntegrityError

from app.models import Poll, Slot, SlotBlock
from app.services.slug import generate_unique_slug

from .conftest import create_poll


@pytest.mark.asyncio
async def test_create_poll_atomically_creates_creator_response(client):
    result = await create_poll(client)

    fetched = await client.get(f"/api/polls/{result['slug']}")
    assert fetched.status_code == 200
    data = fetched.json()

    assert data["poll"]["slug"] == result["slug"]
    assert data["poll"]["title"] == "June Forum Date"
    assert data["poll"]["created_by_name"] == "Zack"
    assert len(data["slots"]) == 3
    assert len(data["responses"]) == 1
    creator = data["responses"][0]
    assert creator["id"] == result["response_id"]
    assert creator["name"] == "Zack"
    assert sorted(creator["votes"].values()) == ["if_need_be", "yes"]


@pytest.mark.asyncio
async def test_list_polls_returns_clickable_summaries(client):
    first = await create_poll(client, title="June Forum Date")
    second = await create_poll(client, title="Drinks")

    response = await client.get("/api/polls")

    assert response.status_code == 200
    data = response.json()
    assert {item["slug"] for item in data} == {first["slug"], second["slug"]}
    drinks = next(item for item in data if item["title"] == "Drinks")
    assert drinks["created_by_name"] == "Zack"
    assert drinks["slot_count"] == 3
    assert drinks["response_count"] == 1


@pytest.mark.asyncio
async def test_create_poll_requires_at_least_one_slot(client):
    response = await client.post(
        "/api/polls",
        json={
            "title": "No slots",
            "created_by_name": "Zack",
            "slots": [],
            "creator_votes": [],
        },
    )

    assert response.status_code == 422


@pytest.mark.asyncio
async def test_create_poll_rejects_creator_votes_outside_submitted_slots(client):
    response = await client.post(
        "/api/polls",
        json={
            "title": "Bad creator vote",
            "created_by_name": "Zack",
            "slots": [{"date": "2026-06-01", "block": "AM"}],
            "creator_votes": [
                {"date": "2026-06-02", "block": "AM", "choice": "yes"},
            ],
        },
    )

    assert response.status_code == 400
    assert "creator vote" in response.json()["detail"]


@pytest.mark.asyncio
async def test_create_poll_rejects_duplicate_slots(client):
    response = await client.post(
        "/api/polls",
        json={
            "title": "Duplicate",
            "created_by_name": "Zack",
            "slots": [
                {"date": "2026-06-01", "block": "AM"},
                {"date": "2026-06-01", "block": "AM"},
            ],
            "creator_votes": [],
        },
    )

    assert response.status_code == 400
    assert "Duplicate slots" in response.json()["detail"]


@pytest.mark.asyncio
async def test_fetch_bad_slug_returns_404(client):
    response = await client.get("/api/polls/no-such-slug")

    assert response.status_code == 404


@pytest.mark.asyncio
async def test_generate_unique_slug_retries_collision(session):
    first = Poll(slug="duplicate1", title="Existing", created_by_name="Zack")
    session.add(first)
    await session.commit()

    candidates = iter(["duplicate1", "freshslug2"])

    slug = await generate_unique_slug(session, make=lambda length: next(candidates))

    assert slug == "freshslug2"


@pytest.mark.asyncio
async def test_slot_uniqueness_constraint_is_enforced(session):
    poll = Poll(slug="uniqueslot", title="Unique", created_by_name="Zack")
    session.add(poll)
    await session.flush()
    session.add_all(
        [
            Slot(poll_id=poll.id, date=date(2026, 6, 1), block=SlotBlock.AM, order=0),
            Slot(poll_id=poll.id, date=date(2026, 6, 1), block=SlotBlock.AM, order=1),
        ]
    )

    with pytest.raises(IntegrityError):
        await session.commit()
