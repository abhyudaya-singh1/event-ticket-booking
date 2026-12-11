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


def test_login_returns_a_token_for_valid_credentials(client, register_user):
    user = register_user()

    response = client.post("/api/auth/login", json={"email": user["email"], "password": user["password"]})

    assert response.status_code == 200
    assert response.json()["access_token"]
    assert response.json()["user"]["email"] == user["email"]


def test_login_is_case_insensitive_on_the_email(client, register_user):
    user = register_user(email="asha@example.com")

    response = client.post("/api/auth/login", json={"email": "ASHA@Example.com", "password": user["password"]})

    assert response.status_code == 200


def test_login_rejects_a_wrong_password(client, register_user):
    user = register_user()

    response = client.post("/api/auth/login", json={"email": user["email"], "password": "WrongPassword1"})

    assert response.status_code == 401
    assert response.json()["detail"] == "Incorrect email or password"


def test_login_rejects_an_unknown_email(client):
    response = client.post("/api/auth/login", json={"email": "nobody@example.com", "password": "Password123"})

    assert response.status_code == 401
    assert response.json()["detail"] == "Incorrect email or password"


def test_me_returns_the_signed_in_user(client, register_user):
    user = register_user()

    response = client.get("/api/auth/me", headers=user["headers"])

    assert response.status_code == 200
    assert response.json()["email"] == user["email"]


def test_me_requires_a_token(client):
    response = client.get("/api/auth/me")

    assert response.status_code == 401


def test_me_rejects_a_tampered_token(client):
    response = client.get("/api/auth/me", headers={"Authorization": "Bearer not-a-real-token"})

    assert response.status_code == 401
