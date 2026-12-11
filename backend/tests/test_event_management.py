"""Editing and removing events (admin only)."""
def test_admin_can_update_an_event(client, admin, create_event, event_payload):
    event = create_event()

    response = client.put(
        f"/api/events/{event['id']}",
        json=event_payload(name="Rock Night Reloaded", ticket_price=750, seats_available=120),
        headers=admin["headers"],
    )

    assert response.status_code == 200
    body = response.json()
    assert body["name"] == "Rock Night Reloaded"
    assert body["ticket_price"] == 750
    assert body["seats_available"] == 120
    assert body["code"] == "EVT-001"


def test_updating_an_event_requires_an_admin(client, register_user, create_event, event_payload):
    event = create_event()
    user = register_user()

    response = client.put(f"/api/events/{event['id']}", json=event_payload(name="Hijacked"), headers=user["headers"])

    assert response.status_code == 403


def test_updating_an_unknown_event_returns_not_found(client, admin, event_payload):
    response = client.put("/api/events/9999", json=event_payload(), headers=admin["headers"])

    assert response.status_code == 404


def test_update_rejects_a_code_used_by_another_event(client, admin, create_event, event_payload):
    create_event(code="EVT-001")
    second = create_event(code="EVT-002", name="Second Show")

    response = client.put(
        f"/api/events/{second['id']}",
        json=event_payload(code="EVT-001"),
        headers=admin["headers"],
    )

    assert response.status_code == 409
    assert "code" in response.json()["detail"].lower()


def test_update_allows_an_event_to_keep_its_own_code(client, admin, create_event, event_payload):
    event = create_event(code="EVT-001")

    response = client.put(
        f"/api/events/{event['id']}",
        json=event_payload(code="evt-001", name="Renamed"),
        headers=admin["headers"],
    )

    assert response.status_code == 200
    assert response.json()["name"] == "Renamed"


def test_update_validates_the_payload(client, admin, create_event, event_payload):
    event = create_event()

    response = client.put(f"/api/events/{event['id']}", json={"code": "EVT-001"}, headers=admin["headers"])

    assert response.status_code == 422


def test_admin_can_delete_an_event(client, admin, create_event):
    event = create_event()

    response = client.delete(f"/api/events/{event['id']}", headers=admin["headers"])

    assert response.status_code == 204
    assert client.get("/api/events", headers=admin["headers"]).json() == []


def test_deleting_an_event_requires_an_admin(client, register_user, create_event):
    event = create_event()
    user = register_user()

    response = client.delete(f"/api/events/{event['id']}", headers=user["headers"])

    assert response.status_code == 403
    assert client.get("/api/events", headers=user["headers"]).json() != []


def test_deleting_an_unknown_event_returns_not_found(client, admin):
    response = client.delete("/api/events/9999", headers=admin["headers"])

    assert response.status_code == 404
