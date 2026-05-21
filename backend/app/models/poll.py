from __future__ import annotations

import enum
import uuid
from datetime import UTC, date, datetime

from sqlalchemy import Date, DateTime, Enum, ForeignKey, Integer, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


def uuid_string() -> str:
    return str(uuid.uuid4())


def utc_now() -> datetime:
    return datetime.now(UTC)


class SlotBlock(enum.StrEnum):
    AM = "AM"
    PM = "PM"


class VoteChoice(enum.StrEnum):
    yes = "yes"
    if_need_be = "if_need_be"


class Poll(Base):
    __tablename__ = "polls"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_string)
    slug: Mapped[str] = mapped_column(String(32), unique=True, index=True, nullable=False)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    created_by_name: Mapped[str] = mapped_column(String(100), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    slots: Mapped[list[Slot]] = relationship(
        back_populates="poll",
        cascade="all, delete-orphan",
        order_by="Slot.order",
    )
    responses: Mapped[list[Response]] = relationship(
        back_populates="poll",
        cascade="all, delete-orphan",
        order_by="Response.created_at",
    )


class Slot(Base):
    __tablename__ = "slots"
    __table_args__ = (UniqueConstraint("poll_id", "date", "block", name="uq_slot_poll_date_block"),)

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_string)
    poll_id: Mapped[str] = mapped_column(ForeignKey("polls.id", ondelete="CASCADE"), nullable=False)
    date: Mapped[date] = mapped_column(Date, nullable=False)
    block: Mapped[str] = mapped_column(String(40), nullable=False)
    order: Mapped[int] = mapped_column(Integer, nullable=False, default=0)

    poll: Mapped[Poll] = relationship(back_populates="slots")
    votes: Mapped[list[Vote]] = relationship(back_populates="slot", cascade="all, delete-orphan")


class Response(Base):
    __tablename__ = "responses"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_string)
    poll_id: Mapped[str] = mapped_column(ForeignKey("polls.id", ondelete="CASCADE"), nullable=False)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=utc_now,
        onupdate=utc_now,
    )

    poll: Mapped[Poll] = relationship(back_populates="responses")
    votes: Mapped[list[Vote]] = relationship(
        back_populates="response",
        cascade="all, delete-orphan",
        order_by="Vote.slot_id",
    )


class Vote(Base):
    __tablename__ = "votes"
    __table_args__ = (UniqueConstraint("response_id", "slot_id", name="uq_vote_response_slot"),)

    response_id: Mapped[str] = mapped_column(
        ForeignKey("responses.id", ondelete="CASCADE"),
        primary_key=True,
    )
    slot_id: Mapped[str] = mapped_column(
        ForeignKey("slots.id", ondelete="CASCADE"),
        primary_key=True,
    )
    choice: Mapped[VoteChoice] = mapped_column(Enum(VoteChoice), nullable=False)

    response: Mapped[Response] = relationship(back_populates="votes")
    slot: Mapped[Slot] = relationship(back_populates="votes")
