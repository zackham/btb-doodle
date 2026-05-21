from __future__ import annotations

from collections.abc import Sequence
from dataclasses import dataclass
from datetime import date
from typing import Any


@dataclass(frozen=True)
class RankedSlot:
    slot_id: str
    date: date
    block: str
    yes_count: int
    maybe_count: int
    no_count: int
    response_count: int
    score: float

    @property
    def reason(self) -> str:
        return (
            f"{self.yes_count} yes, {self.maybe_count} if-need-be, "
            f"{self.no_count} no"
        )


def _get(item: Any, key: str, default: Any = None) -> Any:
    if isinstance(item, dict):
        return item.get(key, default)
    return getattr(item, key, default)


def _slot_date(slot: Any) -> date:
    value = _get(slot, "date")
    if isinstance(value, date):
        return value
    return date.fromisoformat(str(value))


def _block_order(block: str) -> int:
    return 0 if block == "AM" else 1


def rank_slots(slots: Sequence[Any], responses: Sequence[Any]) -> list[RankedSlot]:
    if not responses:
        return []

    ranked: list[RankedSlot] = []
    for slot in slots:
        slot_id = str(_get(slot, "id"))
        yes_count = 0
        maybe_count = 0
        no_count = 0

        for response in responses:
            votes = _get(response, "votes", {}) or {}
            choice = votes.get(slot_id)
            if choice == "yes":
                yes_count += 1
            elif choice == "if_need_be":
                maybe_count += 1
            else:
                no_count += 1

        score = yes_count + (0.5 * maybe_count) - no_count
        ranked.append(
            RankedSlot(
                slot_id=slot_id,
                date=_slot_date(slot),
                block=str(_get(slot, "block")),
                yes_count=yes_count,
                maybe_count=maybe_count,
                no_count=no_count,
                response_count=len(responses),
                score=score,
            )
        )

    return sorted(
        ranked,
        key=lambda item: (
            -item.score,
            -item.yes_count,
            item.no_count,
            item.date,
            _block_order(item.block),
        ),
    )


def headline_for_rankings(ranked: Sequence[RankedSlot]) -> str:
    if not ranked:
        return "No responses yet"

    top = ranked[0]
    if top.score <= 0:
        return "No strong consensus yet"

    pieces = [f"{slot.date.isoformat()} {slot.block}: {slot.reason}" for slot in ranked[:3]]
    return "Top slots: " + "; ".join(pieces)
