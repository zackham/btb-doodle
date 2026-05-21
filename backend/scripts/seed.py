import asyncio
from datetime import date

from sqlalchemy import select

from app.database import AsyncSessionLocal, init_db
from app.models import Poll, Response, Slot, Vote, VoteChoice
from app.services.slug import generate_unique_slug


async def main() -> None:
    await init_db()
    async with AsyncSessionLocal() as session:
        existing = await session.scalar(select(Poll).where(Poll.title == "Demo Forum Date"))
        if existing:
            print(f"Demo poll already exists: /p/{existing.slug}")
            return

        poll = Poll(
            slug=await generate_unique_slug(session),
            title="Demo Forum Date",
            created_by_name="Zack",
        )
        session.add(poll)

        slots = [
            Slot(poll=poll, date=date(2026, 6, 1), block="8 AM", order=0),
            Slot(poll=poll, date=date(2026, 6, 1), block="1 PM", order=1),
            Slot(poll=poll, date=date(2026, 6, 3), block="8 AM", order=2),
            Slot(poll=poll, date=date(2026, 6, 5), block="1 PM", order=3),
        ]
        session.add_all(slots)

        zack = Response(poll=poll, name="Zack")
        maya = Response(poll=poll, name="Maya")
        eli = Response(poll=poll, name="Eli")
        session.add_all([zack, maya, eli])
        await session.flush()

        session.add_all(
            [
                Vote(response=zack, slot=slots[0], choice=VoteChoice.yes),
                Vote(response=zack, slot=slots[2], choice=VoteChoice.if_need_be),
                Vote(response=maya, slot=slots[0], choice=VoteChoice.yes),
                Vote(response=maya, slot=slots[1], choice=VoteChoice.if_need_be),
                Vote(response=eli, slot=slots[0], choice=VoteChoice.if_need_be),
                Vote(response=eli, slot=slots[3], choice=VoteChoice.yes),
            ]
        )
        await session.commit()
        print(f"Seeded demo poll: /p/{poll.slug}")


if __name__ == "__main__":
    asyncio.run(main())
