from datetime import date

import pytest

from app.services.ranking import headline_for_rankings, rank_slots

SLOTS = [
    {"id": "a", "date": "2026-06-02", "block": "PM"},
    {"id": "b", "date": "2026-06-01", "block": "AM"},
    {"id": "c", "date": "2026-06-01", "block": "PM"},
]


@pytest.mark.parametrize(
    ("slots", "responses", "expected"),
    [
        (SLOTS[:1], [], []),
        (SLOTS[:1], [{"votes": {}}], [("a", 0, 0, 1, -1)]),
        (SLOTS[:1], [{"votes": {}}, {"votes": {}}], [("a", 0, 0, 2, -2)]),
        (
            SLOTS[:1],
            [
                {"votes": {"a": "yes"}},
                {"votes": {"a": "yes"}},
                {"votes": {"a": "yes"}},
                {"votes": {"a": "yes"}},
                {"votes": {"a": "if_need_be"}},
                {"votes": {"a": "if_need_be"}},
                {"votes": {}},
            ],
            [("a", 4, 2, 1, 4.0)],
        ),
    ],
)
def test_ranking_math_edges(slots, responses, expected):
    ranked = rank_slots(slots, responses)

    assert [
        (item.slot_id, item.yes_count, item.maybe_count, item.no_count, item.score)
        for item in ranked
    ] == expected


def test_ranking_tie_breaks_score_then_yes_then_earliest_date():
    responses = [
        {"votes": {"a": "yes", "b": "if_need_be", "c": "if_need_be"}},
        {"votes": {"a": "yes", "b": "if_need_be", "c": "if_need_be"}},
        {"votes": {"a": "yes", "b": "if_need_be", "c": "if_need_be"}},
        {"votes": {"b": "if_need_be", "c": "if_need_be"}},
        {"votes": {}},
        {"votes": {}},
        {"votes": {}},
    ]

    ranked = rank_slots(SLOTS, responses)

    assert [item.slot_id for item in ranked] == ["a", "b", "c"]
    assert ranked[0].score == ranked[1].score == ranked[2].score == -1.0
    assert ranked[0].yes_count > ranked[1].yes_count
    assert ranked[2].date == date(2026, 6, 1)


def test_no_strong_consensus_headline_for_negative_top_score():
    ranked = rank_slots(SLOTS[:2], [{"votes": {}}, {"votes": {}}])

    assert ranked[0].score <= 0
    assert headline_for_rankings(ranked) == "No strong consensus yet"


def test_empty_ranking_headline():
    assert headline_for_rankings([]) == "No responses yet"


def test_positive_headline_shows_top_three_reason():
    ranked = rank_slots(
        SLOTS,
        [
            {"votes": {"a": "yes", "b": "yes"}},
            {"votes": {"a": "if_need_be", "c": "yes"}},
        ],
    )

    headline = headline_for_rankings(ranked)

    assert headline.startswith("Top slots:")
    assert "yes" in headline
    assert "if-need-be" in headline
