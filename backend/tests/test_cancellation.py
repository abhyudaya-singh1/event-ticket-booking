"""Cancelling a booking."""
from datetime import datetime, timedelta, timezone


def _iso(days_from_now: int) -> str:
    return (datetime.now(timezone.utc) + timedelta(days=days_from_now)).isoformat()


def _book(client, event_id: int, headers: dict, tickets: int = 2) -> dict:
    response = client.post(f"/api/events/{event_id}/book", json={"tickets": tickets}, headers=headers)
    assert response.status_code == 201, response.text
    return response.json()


def test_the_booker_can_cancel_and_the_seats_come_back(client, register_user, create_event):
    user = register_user()
    event = create_event(seats_available=10)
    booking = _book(client, event["id"], user["headers"], tickets=4)

    response = client.post(f"/api/bookings/{booking['id']}/cancel", headers=user["headers"])

    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "cancelled"
    assert body["cancelled_at"].endswith("Z")
    assert client.get("/api/events", headers=user["headers"]).json()[0]["seats_available"] == 10


def test_another_user_cannot_cancel_a_booking(client, register_user, create_event):
    owner = register_user(email="owner@example.com")
    stranger = register_user(email="stranger@example.com")
    event = create_event(seats_available=10)
    booking = _book(client, event["id"], owner["headers"])

    response = client.post(f"/api/bookings/{booking['id']}/cancel", headers=stranger["headers"])

    assert response.status_code == 403
    assert client.get("/api/bookings/me", headers=owner["headers"]).json()[0]["status"] == "confirmed"


def test_a_booking_cannot_be_cancelled_twice(client, register_user, create_event):
    user = register_user()
    event = create_event(seats_available=10)
    booking = _book(client, event["id"], user["headers"], tickets=3)
    assert client.post(f"/api/bookings/{booking['id']}/cancel", headers=user["headers"]).status_code == 200

    response = client.post(f"/api/bookings/{booking['id']}/cancel", headers=user["headers"])

    assert response.status_code == 409
    assert "cancel" in response.json()["detail"].lower()
    # The seats were returned once, not twice.
    assert client.get("/api/events", headers=user["headers"]).json()[0]["seats_available"] == 10


def test_a_booking_cannot_be_cancelled_once_the_event_has_started(client, admin, register_user, create_event, event_payload):
    user = register_user()
    event = create_event()
    booking = _book(client, event["id"], user["headers"])
    client.put(f"/api/events/{event['id']}", json=event_payload(starts_at=_iso(-1)), headers=admin["headers"])

    response = client.post(f"/api/bookings/{booking['id']}/cancel", headers=user["headers"])

    assert response.status_code == 400
    assert "started" in response.json()["detail"].lower()


def test_cancelling_requires_a_token(client, register_user, create_event):
    user = register_user()
    event = create_event()
    booking = _book(client, event["id"], user["headers"])

    assert client.post(f"/api/bookings/{booking['id']}/cancel").status_code == 401


def test_cancelling_an_unknown_booking_returns_not_found(client, register_user):
    user = register_user()

    assert client.post("/api/bookings/9999/cancel", headers=user["headers"]).status_code == 404


def test_cancelling_one_booking_leaves_other_bookings_alone(client, register_user, create_event):
    user = register_user()
    event = create_event(seats_available=10)
    first = _book(client, event["id"], user["headers"], tickets=2)
    _book(client, event["id"], user["headers"], tickets=3)

    client.post(f"/api/bookings/{first['id']}/cancel", headers=user["headers"])

    bookings = client.get("/api/bookings/me", headers=user["headers"]).json()
    statuses = sorted(booking["status"] for booking in bookings)
    assert statuses == ["cancelled", "confirmed"]
    # 10 seats - 2 - 3 booked, then 2 returned by the cancellation.
    assert client.get("/api/events", headers=user["headers"]).json()[0]["seats_available"] == 7
