from __future__ import annotations

from datetime import UTC, datetime
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi import Response as FastAPIResponse
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.api.polls import get_poll_by_slug
from app.database import get_session
from app.models import Poll, Response, Vote, VoteChoice
from app.schemas.polls import ResponseCreate, ResponseId, ResponseUpdate

router = APIRouter(prefix="/api/polls", tags=["responses"])
SessionDep = Annotated[AsyncSession, Depends(get_session)]


def _uuid_string(value: UUID | str) -> str:
    return str(value)


async def _get_response(session: AsyncSession, poll: Poll, response_id: str) -> Response:
    response = await session.scalar(
        select(Response)
        .where(Response.poll_id == poll.id, Response.id == response_id)
        .options(selectinload(Response.votes))
    )
    if response is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Response not found")
    return response


def _slot_ids_for_poll(poll: Poll) -> set[str]:
    return {slot.id for slot in poll.slots}


def _validate_votes(votes: list, slot_ids: set[str]) -> None:
    vote_ids = [_uuid_string(vote.slot_id) for vote in votes]
    if len(vote_ids) != len(set(vote_ids)):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Duplicate votes for the same slot are not allowed",
        )
    invalid = [slot_id for slot_id in vote_ids if slot_id not in slot_ids]
    if invalid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Every vote must reference a slot in this poll",
        )


async def _replace_votes(session: AsyncSession, response: Response, votes: list) -> None:
    await session.execute(delete(Vote).where(Vote.response_id == response.id))
    for vote_input in votes:
        session.add(
            Vote(
                response_id=response.id,
                slot_id=_uuid_string(vote_input.slot_id),
                choice=VoteChoice(vote_input.choice),
            )
        )


@router.post("/{slug}/responses", response_model=ResponseId, status_code=status.HTTP_201_CREATED)
async def create_response(
    slug: str,
    payload: ResponseCreate,
    session: SessionDep,
):
    poll = await get_poll_by_slug(session, slug)
    _validate_votes(payload.votes, _slot_ids_for_poll(poll))

    response = Response(poll_id=poll.id, name=payload.name)
    session.add(response)
    await session.flush()
    await _replace_votes(session, response, payload.votes)
    await session.commit()
    return ResponseId(response_id=response.id)


@router.patch("/{slug}/responses/{response_id}", response_model=ResponseId)
async def update_response(
    slug: str,
    response_id: str,
    payload: ResponseUpdate,
    session: SessionDep,
):
    if payload.name is None and payload.votes is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Provide name and/or votes to update",
        )

    poll = await get_poll_by_slug(session, slug)
    response = await _get_response(session, poll, response_id)

    if payload.name is not None:
        response.name = payload.name
    if payload.votes is not None:
        _validate_votes(payload.votes, _slot_ids_for_poll(poll))
        await _replace_votes(session, response, payload.votes)
    response.updated_at = datetime.now(UTC)

    await session.commit()
    return ResponseId(response_id=response.id)


@router.delete("/{slug}/responses/{response_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_response(
    slug: str,
    response_id: str,
    session: SessionDep,
):
    poll = await get_poll_by_slug(session, slug)
    response = await _get_response(session, poll, response_id)
    await session.delete(response)
    await session.commit()
    return FastAPIResponse(status_code=status.HTTP_204_NO_CONTENT)
