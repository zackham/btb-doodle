import pytest

from .conftest import create_poll


@pytest.mark.asyncio
async def test_api_happy_path_create_second_response_fetch_edit_fetch(client):
    created = await create_poll(client)
    slug = created["slug"]
    poll = (await client.get(f"/api/polls/{slug}")).json()
    slots = poll["slots"]

    second = await client.post(
        f"/api/polls/{slug}/responses",
        json={
            "name": "Eli",
            "votes": [
                {"slot_id": slots[0]["id"], "choice": "if_need_be"},
                {"slot_id": slots[1]["id"], "choice": "yes"},
            ],
        },
    )
    assert second.status_code == 201
    second_id = second.json()["response_id"]

    poll = (await client.get(f"/api/polls/{slug}")).json()
    assert len(poll["responses"]) == 2
    assert next(item for item in poll["responses"] if item["id"] == second_id)["votes"] == {
        slots[0]["id"]: "if_need_be",
        slots[1]["id"]: "yes",
    }

    edit = await client.patch(
        f"/api/polls/{slug}/responses/{created['response_id']}",
        json={"votes": [{"slot_id": slots[1]["id"], "choice": "yes"}]},
    )
    assert edit.status_code == 200

    poll = (await client.get(f"/api/polls/{slug}")).json()
    creator = next(item for item in poll["responses"] if item["id"] == created["response_id"])
    assert creator["name"] == "Zack"
    assert creator["votes"] == {slots[1]["id"]: "yes"}

