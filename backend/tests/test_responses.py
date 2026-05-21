import pytest

from .conftest import create_poll


async def slot_ids(client, slug: str) -> list[str]:
    poll = (await client.get(f"/api/polls/{slug}")).json()
    return [slot["id"] for slot in poll["slots"]]


@pytest.mark.asyncio
async def test_create_update_and_delete_response(client):
    created = await create_poll(client)
    slug = created["slug"]
    slots = await slot_ids(client, slug)

    response = await client.post(
        f"/api/polls/{slug}/responses",
        json={
            "name": "Maya",
            "votes": [
                {"slot_id": slots[0], "choice": "yes"},
                {"slot_id": slots[1], "choice": "if_need_be"},
            ],
        },
    )
    assert response.status_code == 201, response.text
    maya_id = response.json()["response_id"]

    fetched = (await client.get(f"/api/polls/{slug}")).json()
    maya = next(item for item in fetched["responses"] if item["id"] == maya_id)
    assert maya["votes"] == {slots[0]: "yes", slots[1]: "if_need_be"}

    updated = await client.patch(
        f"/api/polls/{slug}/responses/{maya_id}",
        json={
            "name": "Maya R.",
            "votes": [{"slot_id": slots[2], "choice": "yes"}],
        },
    )
    assert updated.status_code == 200

    fetched = (await client.get(f"/api/polls/{slug}")).json()
    maya = next(item for item in fetched["responses"] if item["id"] == maya_id)
    assert maya["name"] == "Maya R."
    assert maya["votes"] == {slots[2]: "yes"}

    deleted = await client.delete(f"/api/polls/{slug}/responses/{maya_id}")
    assert deleted.status_code == 204

    fetched = (await client.get(f"/api/polls/{slug}")).json()
    assert maya_id not in [item["id"] for item in fetched["responses"]]


@pytest.mark.asyncio
async def test_response_vote_must_reference_poll_slot(client):
    created = await create_poll(client)
    response = await client.post(
        f"/api/polls/{created['slug']}/responses",
        json={
            "name": "Maya",
            "votes": [{"slot_id": "00000000-0000-0000-0000-000000000000", "choice": "yes"}],
        },
    )

    assert response.status_code == 400
    assert "slot in this poll" in response.json()["detail"]


@pytest.mark.asyncio
async def test_response_rejects_duplicate_slot_votes(client):
    created = await create_poll(client)
    slots = await slot_ids(client, created["slug"])

    response = await client.post(
        f"/api/polls/{created['slug']}/responses",
        json={
            "name": "Maya",
            "votes": [
                {"slot_id": slots[0], "choice": "yes"},
                {"slot_id": slots[0], "choice": "if_need_be"},
            ],
        },
    )

    assert response.status_code == 400
    assert "Duplicate votes" in response.json()["detail"]


@pytest.mark.asyncio
async def test_bad_response_id_returns_404(client):
    created = await create_poll(client)

    response = await client.patch(
        f"/api/polls/{created['slug']}/responses/00000000-0000-0000-0000-000000000000",
        json={"name": "Nobody"},
    )

    assert response.status_code == 404


@pytest.mark.asyncio
async def test_bad_slug_on_response_endpoint_returns_404(client):
    response = await client.post(
        "/api/polls/nope/responses",
        json={"name": "Maya", "votes": []},
    )

    assert response.status_code == 404

