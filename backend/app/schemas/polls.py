from datetime import date, datetime
from typing import Annotated
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.models import VoteChoice

NameField = Annotated[str, Field(min_length=1, max_length=100)]
TitleField = Annotated[str, Field(min_length=1, max_length=200)]
SlotBlockField = Annotated[str, Field(min_length=1, max_length=40)]


class CleanStrings(BaseModel):
    @field_validator("*", mode="before")
    @classmethod
    def strip_strings(cls, value: object) -> object:
        if isinstance(value, str):
            return value.strip()
        return value


class SlotInput(CleanStrings):
    date: date
    block: SlotBlockField

    model_config = ConfigDict(use_enum_values=True)


class CreatorVoteInput(SlotInput):
    choice: VoteChoice

    model_config = ConfigDict(use_enum_values=True)


class VoteInput(BaseModel):
    slot_id: UUID
    choice: VoteChoice

    model_config = ConfigDict(use_enum_values=True)


class PollCreate(CleanStrings):
    title: TitleField
    created_by_name: NameField
    slots: Annotated[list[SlotInput], Field(min_length=1)]
    creator_votes: list[CreatorVoteInput] = Field(default_factory=list)

    model_config = ConfigDict(use_enum_values=True)


class ResponseCreate(CleanStrings):
    name: NameField
    votes: list[VoteInput] = Field(default_factory=list)

    model_config = ConfigDict(use_enum_values=True)


class ResponseUpdate(CleanStrings):
    name: NameField | None = None
    votes: list[VoteInput] | None = None

    model_config = ConfigDict(use_enum_values=True)


class PollPublic(BaseModel):
    slug: str
    title: str
    created_by_name: str
    created_at: datetime


class PollListItem(PollPublic):
    slot_count: int
    response_count: int


class SlotPublic(BaseModel):
    id: str
    date: date
    block: str

    model_config = ConfigDict(use_enum_values=True)


class ResponsePublic(BaseModel):
    id: str
    name: str
    created_at: datetime
    updated_at: datetime
    votes: dict[str, VoteChoice]

    model_config = ConfigDict(use_enum_values=True)


class PollDetail(BaseModel):
    poll: PollPublic
    slots: list[SlotPublic]
    responses: list[ResponsePublic]

    model_config = ConfigDict(use_enum_values=True)


class PollCreateResult(BaseModel):
    slug: str
    response_id: str


class ResponseId(BaseModel):
    response_id: str
