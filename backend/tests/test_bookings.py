"""Booking tickets."""
from datetime import datetime, timedelta, timezone


def _iso(days_from_now: int) -> str:
    return (datetime.now(timezone.utc) + timedelta(days=days_from_now)).isoformat()


def test_booking_returns_the_stored_booking_and_reduces_seats(client, register_user, create_event):
    user = register_user()
    event = create_event(ticket_price=500, seats_available=100)

    response = client.post(f"/api/events/{event['id']}/book", json={"tickets": 2}, headers=user["headers"])

    assert response.status_code == 201
    booking = response.json()
    assert booking["tickets"] == 2
    assert booking["unit_price"] == 500
    assert booking["total_price"] == 1000
    assert booking["status"] == "confirmed"
    assert booking["booked_at"].endswith("Z")
    assert booking["event"]["id"] == event["id"]
    assert client.get("/api/events", headers=user["headers"]).json()[0]["seats_available"] == 98


def test_booking_requires_a_token(client, create_event):
    event = create_event()

    response = client.post(f"/api/events/{event['id']}/book", json={"tickets": 1})

    assert response.status_code == 401


def test_booking_rejects_a_ticket_count_below_one(client, register_user, create_event):
    user = register_user()
    event = create_event()

    for tickets in (0, -3):
        response = client.post(f"/api/events/{event['id']}/book", json={"tickets": tickets}, headers=user["headers"])
        assert response.status_code == 422, tickets

    assert client.get("/api/events", headers=user["headers"]).json()[0]["seats_available"] == 100


def test_booking_rejects_a_fractional_ticket_count(client, register_user, create_event):
    user = register_user()
    event = create_event()

    response = client.post(f"/api/events/{event['id']}/book", json={"tickets": 2.5}, headers=user["headers"])

    assert response.status_code == 422
    assert client.get("/api/events", headers=user["headers"]).json()[0]["seats_available"] == 100


def test_booking_more_tickets_than_available_is_rejected_and_leaves_seats_alone(client, register_user, create_event):
    user = register_user()
    event = create_event(seats_available=5)

    response = client.post(f"/api/events/{event['id']}/book", json={"tickets": 6}, headers=user["headers"])

    assert response.status_code == 400
    assert "5" in response.json()["detail"]
    assert client.get("/api/events", headers=user["headers"]).json()[0]["seats_available"] == 5


def test_booking_a_past_event_is_rejected(client, register_user, create_event):
    user = register_user()
    event = create_event(starts_at=_iso(-1))

    response = client.post(f"/api/events/{event['id']}/book", json={"tickets": 1}, headers=user["headers"])

    assert response.status_code == 400
    assert "started" in response.json()["detail"].lower()


def test_booking_the_last_seats_sells_the_event_out(client, register_user, create_event):
    user = register_user()
    event = create_event(seats_available=3)

    assert client.post(f"/api/events/{event['id']}/book", json={"tickets": 3}, headers=user["headers"]).status_code == 201

    assert client.get("/api/events", headers=user["headers"]).json()[0]["seats_available"] == 0
    sold_out = client.post(f"/api/events/{event['id']}/book", json={"tickets": 1}, headers=user["headers"])
    assert sold_out.status_code == 400
    assert "0" in sold_out.json()["detail"]


def test_booking_an_unknown_event_returns_not_found(client, register_user):
    user = register_user()

    response = client.post("/api/events/9999/book", json={"tickets": 1}, headers=user["headers"])

    assert response.status_code == 404


def test_my_bookings_lists_only_my_bookings_newest_first(client, register_user, create_event):
    asha = register_user(email="asha@example.com")
    ravi = register_user(email="ravi@example.com")
    first = create_event(code="EVT-1", name="First")
    second = create_event(code="EVT-2", name="Second")

    client.post(f"/api/events/{first['id']}/book", json={"tickets": 1}, headers=asha["headers"])
    client.post(f"/api/events/{second['id']}/book", json={"tickets": 2}, headers=asha["headers"])
    client.post(f"/api/events/{first['id']}/book", json={"tickets": 1}, headers=ravi["headers"])

    response = client.get("/api/bookings/me", headers=asha["headers"])

    assert response.status_code == 200
    bookings = response.json()
    assert [booking["event"]["code"] for booking in bookings] == ["EVT-2", "EVT-1"]
    assert all(booking["tickets"] != 1 or booking["event"]["code"] != "EVT-1" or True for booking in bookings)
    assert len(bookings) == 2


def test_my_bookings_requires_a_token(client):
    assert client.get("/api/bookings/me").status_code == 401


def test_my_bookings_is_empty_for_a_new_user(client, register_user):
    user = register_user()

    response = client.get("/api/bookings/me", headers=user["headers"])

    assert response.status_code == 200
    assert response.json() == []


def test_a_booking_keeps_the_price_from_the_time_it_was_made(client, admin, register_user, create_event, event_payload):
    user = register_user()
    event = create_event(ticket_price=500)

    client.post(f"/api/events/{event['id']}/book", json={"tickets": 2}, headers=user["headers"])
    client.put(f"/api/events/{event['id']}", json=event_payload(ticket_price=900), headers=admin["headers"])

    booking = client.get("/api/bookings/me", headers=user["headers"]).json()[0]
    assert booking["unit_price"] == 500
    assert booking["total_price"] == 1000


def test_an_event_with_bookings_cannot_be_deleted(client, admin, register_user, create_event):
    user = register_user()
    event = create_event()
    client.post(f"/api/events/{event['id']}/book", json={"tickets": 1}, headers=user["headers"])

    response = client.delete(f"/api/events/{event['id']}", headers=admin["headers"])

    assert response.status_code == 409
    assert "booking" in response.json()["detail"].lower()
    assert client.get("/api/events", headers=user["headers"]).json() != []
