"""Registration behaviour."""
import json


def test_register_returns_a_token_and_the_new_user(client):
    response = client.post(
        "/api/auth/register",
        json={"email": "asha@example.com", "password": "Password123", "full_name": "Asha Rao"},
    )

    assert response.status_code == 201
    body = response.json()
    assert body["token_type"] == "bearer"
    assert body["access_token"]
    assert body["user"]["email"] == "asha@example.com"
    assert body["user"]["full_name"] == "Asha Rao"
    assert body["user"]["role"] == "user"
    assert "password" not in json.dumps(body).lower()


def test_register_rejects_a_duplicate_email(client):
    payload = {"email": "asha@example.com", "password": "Password123", "full_name": "Asha Rao"}
    assert client.post("/api/auth/register", json=payload).status_code == 201

    response = client.post("/api/auth/register", json=payload)

    assert response.status_code == 409
    assert "already exists" in response.json()["detail"].lower()


def test_register_rejects_an_invalid_email(client):
    response = client.post(
        "/api/auth/register",
        json={"email": "not-an-email", "password": "Password123", "full_name": "Asha Rao"},
    )

    assert response.status_code == 422


def test_register_rejects_a_short_password(client):
    response = client.post(
        "/api/auth/register",
        json={"email": "asha@example.com", "password": "short", "full_name": "Asha Rao"},
    )

    assert response.status_code == 422


def test_register_normalises_the_email_to_lowercase(client):
    response = client.post(
        "/api/auth/register",
        json={"email": "  Asha@Example.COM ", "password": "Password123", "full_name": "Asha Rao"},
    )

    assert response.status_code == 201
    assert response.json()["user"]["email"] == "asha@example.com"
