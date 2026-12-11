"""Adding seats to an event (admin only)."""
def test_admin_can_add_seats(client, admin, create_event):
    event = create_event(seats_available=10)

    response = client.post(f"/api/events/{event['id']}/add-seats", json={"seats": 50}, headers=admin["headers"])

    assert response.status_code == 200
    assert response.json()["seats_available"] == 60
    assert client.get("/api/events", headers=admin["headers"]).json()[0]["seats_available"] == 60


def test_adding_seats_requires_an_admin(client, register_user, create_event):
    user = register_user()
    event = create_event(seats_available=10)

    response = client.post(f"/api/events/{event['id']}/add-seats", json={"seats": 50}, headers=user["headers"])

    assert response.status_code == 403
    assert client.get("/api/events", headers=user["headers"]).json()[0]["seats_available"] == 10


def test_adding_seats_requires_a_token(client, create_event):
    event = create_event()

    assert client.post(f"/api/events/{event['id']}/add-seats", json={"seats": 50}).status_code == 401


def test_adding_seats_rejects_a_count_below_one(client, admin, create_event):
    event = create_event(seats_available=10)

    for seats in (0, -20):
        response = client.post(f"/api/events/{event['id']}/add-seats", json={"seats": seats}, headers=admin["headers"])
        assert response.status_code == 422, seats

    assert client.get("/api/events", headers=admin["headers"]).json()[0]["seats_available"] == 10


def test_adding_seats_to_an_unknown_event_returns_not_found(client, admin):
    response = client.post("/api/events/9999/add-seats", json={"seats": 5}, headers=admin["headers"])

    assert response.status_code == 404


def test_adding_seats_reopens_a_sold_out_event(client, admin, register_user, create_event):
    user = register_user()
    event = create_event(seats_available=1)
    assert client.post(f"/api/events/{event['id']}/book", json={"tickets": 1}, headers=user["headers"]).status_code == 201
    assert client.post(f"/api/events/{event['id']}/book", json={"tickets": 1}, headers=user["headers"]).status_code == 400

    client.post(f"/api/events/{event['id']}/add-seats", json={"seats": 5}, headers=admin["headers"])

    assert client.post(f"/api/events/{event['id']}/book", json={"tickets": 1}, headers=user["headers"]).status_code == 201
