"""Listing upcoming events and searching them."""
from datetime import datetime, timedelta, timezone


def _iso(days_from_now: int) -> str:
    return (datetime.now(timezone.utc) + timedelta(days=days_from_now)).isoformat()


def test_list_returns_upcoming_events_soonest_first(client, register_user, create_event):
    user = register_user()
    create_event(code="EVT-LATE", name="Late Show", starts_at=_iso(30))
    create_event(code="EVT-SOON", name="Soon Show", starts_at=_iso(2))
    create_event(code="EVT-PAST", name="Past Show", starts_at=_iso(-2))

    response = client.get("/api/events", headers=user["headers"])

    assert response.status_code == 200
    assert [event["code"] for event in response.json()] == ["EVT-SOON", "EVT-LATE"]


def test_listing_events_requires_a_token(client):
    assert client.get("/api/events").status_code == 401


def test_searching_events_requires_a_token(client):
    assert client.get("/api/events/search", params={"name": "rock"}).status_code == 401


def test_search_matches_part_of_the_name_ignoring_case(client, register_user, create_event):
    user = register_user()
    create_event(code="EVT-1", name="Midnight Rock Night", starts_at=_iso(5))
    create_event(code="EVT-2", name="Jazz Evening", starts_at=_iso(6))

    response = client.get("/api/events/search", params={"name": "ROCK"}, headers=user["headers"])

    assert response.status_code == 200
    assert [event["code"] for event in response.json()] == ["EVT-1"]


def test_search_matches_part_of_the_venue(client, register_user, create_event):
    user = register_user()
    create_event(code="EVT-1", venue="Kalinga Stadium", starts_at=_iso(5))
    create_event(code="EVT-2", venue="Rabindra Mandap", starts_at=_iso(6))

    response = client.get("/api/events/search", params={"venue": "kalinga"}, headers=user["headers"])

    assert [event["code"] for event in response.json()] == ["EVT-1"]


def test_search_matches_the_category_exactly(client, register_user, create_event):
    user = register_user()
    create_event(code="EVT-1", category="Concert", starts_at=_iso(5))
    create_event(code="EVT-2", category="conference", starts_at=_iso(6))

    response = client.get("/api/events/search", params={"category": "CONCERT"}, headers=user["headers"])

    assert [event["code"] for event in response.json()] == ["EVT-1"]


def test_search_filters_by_date_range(client, register_user, create_event):
    user = register_user()
    start = datetime(2027, 2, 10, tzinfo=timezone.utc)
    create_event(code="EVT-1", starts_at=start.isoformat())
    create_event(code="EVT-2", starts_at=(start + timedelta(days=10)).isoformat())
    create_event(code="EVT-3", starts_at=(start + timedelta(days=40)).isoformat())

    response = client.get(
        "/api/events/search",
        params={"start_date": "2027-02-01", "end_date": "2027-02-28"},
        headers=user["headers"],
    )

    assert [event["code"] for event in response.json()] == ["EVT-1", "EVT-2"]


def test_search_filters_by_price_range(client, register_user, create_event):
    user = register_user()
    create_event(code="EVT-1", ticket_price=200, starts_at=_iso(5))
    create_event(code="EVT-2", ticket_price=800, starts_at=_iso(6))
    create_event(code="EVT-3", ticket_price=2000, starts_at=_iso(7))

    response = client.get(
        "/api/events/search",
        params={"min_price": 500, "max_price": 1500},
        headers=user["headers"],
    )

    assert [event["code"] for event in response.json()] == ["EVT-2"]


def test_search_combines_filters(client, register_user, create_event):
    user = register_user()
    create_event(code="EVT-1", name="Rock Night", venue="Kalinga Stadium", ticket_price=500, starts_at=_iso(5))
    create_event(code="EVT-2", name="Rock Night", venue="Rabindra Mandap", ticket_price=500, starts_at=_iso(5))
    create_event(code="EVT-3", name="Rock Night", venue="Kalinga Stadium", ticket_price=5000, starts_at=_iso(5))

    response = client.get(
        "/api/events/search",
        params={"name": "rock", "venue": "kalinga", "max_price": 1000},
        headers=user["headers"],
    )

    assert [event["code"] for event in response.json()] == ["EVT-1"]


def test_search_returns_an_empty_list_when_nothing_matches(client, register_user, create_event):
    user = register_user()
    create_event(code="EVT-1", name="Rock Night", starts_at=_iso(5))

    response = client.get("/api/events/search", params={"name": "opera"}, headers=user["headers"])

    assert response.status_code == 200
    assert response.json() == []


def test_search_never_returns_past_events(client, register_user, create_event):
    user = register_user()
    create_event(code="EVT-PAST", name="Old Rock Night", starts_at=_iso(-5))

    response = client.get("/api/events/search", params={"name": "rock"}, headers=user["headers"])

    assert response.json() == []


def test_search_treats_wildcards_as_literal_text(client, register_user, create_event):
    user = register_user()
    create_event(code="EVT-1", name="100% Live", starts_at=_iso(5))
    create_event(code="EVT-2", name="100 Live", starts_at=_iso(6))

    percent = client.get("/api/events/search", params={"name": "100%"}, headers=user["headers"])
    lone_percent = client.get("/api/events/search", params={"name": "%"}, headers=user["headers"])

    # "100%" must not behave as "starts with 100"; only the literal name matches.
    assert [event["code"] for event in percent.json()] == ["EVT-1"]
    # A lone "%" is a literal percent sign, so it finds the name that contains one.
    assert [event["code"] for event in lone_percent.json()] == ["EVT-1"]


def test_search_rejects_an_inverted_price_range(client, register_user):
    user = register_user()

    response = client.get(
        "/api/events/search",
        params={"min_price": 900, "max_price": 100},
        headers=user["headers"],
    )

    assert response.status_code == 400
    assert "min_price" in response.json()["detail"]


def test_search_rejects_a_malformed_date(client, register_user):
    user = register_user()

    response = client.get("/api/events/search", params={"start_date": "not-a-date"}, headers=user["headers"])

    assert response.status_code == 422
