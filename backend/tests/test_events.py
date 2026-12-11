"""Creating and managing events."""
from datetime import datetime, timedelta, timezone


def test_admin_can_create_an_event(client, admin, event_payload):
    response = client.post("/api/events", json=event_payload(), headers=admin["headers"])

    assert response.status_code == 201
    body = response.json()
    assert body["id"] > 0
    assert body["code"] == "EVT-001"
    assert body["name"] == "Rock Night"
    assert body["venue"] == "Kalinga Stadium"
    assert body["category"] == "concert"
    assert body["ticket_price"] == 500
    assert body["seats_available"] == 100
    assert body["starts_at"].endswith("Z")


def test_creating_an_event_requires_a_token(client, event_payload):
    response = client.post("/api/events", json=event_payload())

    assert response.status_code == 401


def test_creating_an_event_requires_an_admin(client, register_user, event_payload):
    user = register_user()

    response = client.post("/api/events", json=event_payload(), headers=user["headers"])

    assert response.status_code == 403
    assert "admin" in response.json()["detail"].lower()


def test_event_codes_must_be_unique(client, admin, event_payload):
    first = client.post("/api/events", json=event_payload(), headers=admin["headers"])
    assert first.status_code == 201

    response = client.post("/api/events", json=event_payload(name="Second Show"), headers=admin["headers"])

    assert response.status_code == 409
    assert "code" in response.json()["detail"].lower()


def test_event_codes_are_compared_case_insensitively(client, admin, event_payload):
    assert client.post("/api/events", json=event_payload(code="EVT-001"), headers=admin["headers"]).status_code == 201

    response = client.post("/api/events", json=event_payload(code=" evt-001 "), headers=admin["headers"])

    assert response.status_code == 409


def test_creating_an_event_validates_the_payload(client, admin, event_payload):
    for override in (
        {"name": ""},
        {"ticket_price": -1},
        {"seats_available": -5},
        {"starts_at": "not-a-date"},
        {"category": ""},
    ):
        response = client.post("/api/events", json=event_payload(**override), headers=admin["headers"])
        assert response.status_code == 422, override


def test_category_is_normalised_to_lowercase(client, admin, event_payload):
    response = client.post("/api/events", json=event_payload(category="  Concert "), headers=admin["headers"])

    assert response.status_code == 201
    assert response.json()["category"] == "concert"


def test_event_start_times_are_stored_in_utc(client, admin, event_payload):
    ist_start = datetime(2027, 1, 20, 18, 30, tzinfo=timezone(timedelta(hours=5, minutes=30)))

    response = client.post("/api/events", json=event_payload(starts_at=ist_start.isoformat()), headers=admin["headers"])

    assert response.status_code == 201
    assert response.json()["starts_at"] == "2027-01-20T13:00:00Z"
