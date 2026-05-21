from __future__ import annotations

from datetime import date
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.database import get_session
from app.models import Poll, Response, Slot, SlotBlock, Vote, VoteChoice
from app.schemas.polls import PollCreate, PollCreateResult, PollDetail, PollListItem
from app.services.slug import generate_unique_slug

router = APIRouter(prefix="/api/polls", tags=["polls"])
SessionDep = Annotated[AsyncSession, Depends(get_session)]


def _slot_key(slot_date: date, block: SlotBlock | str) -> tuple[str, str]:
    block_value = block.value if isinstance(block, SlotBlock) else str(block)
    return (slot_date.isoformat(), block_value)


def _validate_unique_slot_keys(keys: list[tuple[str, str]]) -> None:
    if len(keys) != len(set(keys)):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Duplicate slots are not allowed",
        )


def _poll_detail(poll: Poll) -> PollDetail:
    slots = sorted(poll.slots, key=lambda item: (item.order, item.date, item.block))
    responses = sorted(poll.responses, key=lambda item: item.created_at)
    return PollDetail(
        poll={
            "slug": poll.slug,
            "title": poll.title,
            "created_by_name": poll.created_by_name,
            "created_at": poll.created_at,
        },
        slots=[{"id": slot.id, "date": slot.date, "block": slot.block} for slot in slots],
        responses=[
            {
                "id": response.id,
                "name": response.name,
                "created_at": response.created_at,
                "updated_at": response.updated_at,
                "votes": {vote.slot_id: vote.choice.value for vote in response.votes},
            }
            for response in responses
        ],
    )


async def get_poll_by_slug(session: AsyncSession, slug: str) -> Poll:
    poll = await session.scalar(
        select(Poll)
        .where(Poll.slug == slug)
        .options(
            selectinload(Poll.slots),
            selectinload(Poll.responses).selectinload(Response.votes),
        )
    )
    if poll is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Poll not found")
    return poll


@router.post("", response_model=PollCreateResult, status_code=status.HTTP_201_CREATED)
async def create_poll(payload: PollCreate, session: SessionDep):
    slot_keys = [_slot_key(slot.date, slot.block) for slot in payload.slots]
    _validate_unique_slot_keys(slot_keys)

    allowed = set(slot_keys)
    creator_vote_keys = [_slot_key(vote.date, vote.block) for vote in payload.creator_votes]
    _validate_unique_slot_keys(creator_vote_keys)
    missing = [key for key in creator_vote_keys if key not in allowed]
    if missing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Every creator vote must reference a submitted slot",
        )

    slug = await generate_unique_slug(session)
    poll = Poll(slug=slug, title=payload.title, created_by_name=payload.created_by_name)
    session.add(poll)

    slot_lookup: dict[tuple[str, str], Slot] = {}
    for index, slot_input in enumerate(
        sorted(payload.slots, key=lambda item: (item.date, _slot_key(item.date, item.block)[1]))
    ):
        slot = Slot(
            poll=poll,
            date=slot_input.date,
            block=slot_input.block,
            order=index,
        )
        session.add(slot)
        slot_lookup[_slot_key(slot_input.date, slot_input.block)] = slot

    creator_response = Response(poll=poll, name=payload.created_by_name)
    session.add(creator_response)

    for vote_input in payload.creator_votes:
        slot = slot_lookup[_slot_key(vote_input.date, vote_input.block)]
        session.add(
            Vote(response=creator_response, slot=slot, choice=VoteChoice(vote_input.choice))
        )

    await session.commit()
    return PollCreateResult(slug=poll.slug, response_id=creator_response.id)


@router.get("", response_model=list[PollListItem])
async def list_polls(session: SessionDep):
    polls = (
        await session.scalars(
            select(Poll)
            .options(selectinload(Poll.slots), selectinload(Poll.responses))
            .order_by(Poll.created_at.desc())
        )
    ).all()
    return [
        {
            "slug": poll.slug,
            "title": poll.title,
            "created_by_name": poll.created_by_name,
            "created_at": poll.created_at,
            "slot_count": len(poll.slots),
            "response_count": len(poll.responses),
        }
        for poll in polls
    ]


@router.get("/{slug}", response_model=PollDetail)
async def read_poll(slug: str, session: SessionDep):
    poll = await get_poll_by_slug(session, slug)
    return _poll_detail(poll)
