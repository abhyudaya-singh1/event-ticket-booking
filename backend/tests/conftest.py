"""Shared pytest fixtures: an app bound to a throwaway file database."""
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.main import create_app  # noqa: E402


@pytest.fixture()
def app(tmp_path):
    """A fresh application with its own on-disk SQLite database."""
    return create_app(database_url=f"sqlite:///{tmp_path / 'test.db'}")


@pytest.fixture()
def client(app):
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture()
def session(app):
    """A session for arranging state directly (admins, past events)."""
    db = app.state.session_factory()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture()
def register_user(client):
    """Register a user through the API and return its token and headers."""

    def _register(email: str = "asha@example.com", password: str = "Password123", full_name: str = "Asha Rao"):
        response = client.post(
            "/api/auth/register",
            json={"email": email, "password": password, "full_name": full_name},
        )
        assert response.status_code == 201, response.text
        body = response.json()
        return {
            "id": body["user"]["id"],
            "email": body["user"]["email"],
            "password": password,
            "token": body["access_token"],
            "headers": {"Authorization": f"Bearer {body['access_token']}"},
        }

    return _register


@pytest.fixture()
def admin(client, session):
    """An administrator created directly in the database, then signed in."""
    from app.models import ROLE_ADMIN, User
    from app.security import hash_password

    user = User(
        email="admin@tickets.dev",
        full_name="Admin",
        password_hash=hash_password("Admin@12345"),
        role=ROLE_ADMIN,
    )
    session.add(user)
    session.commit()
    session.refresh(user)

    response = client.post("/api/auth/login", json={"email": "admin@tickets.dev", "password": "Admin@12345"})
    assert response.status_code == 200, response.text
    token = response.json()["access_token"]
    return {"id": user.id, "email": user.email, "headers": {"Authorization": f"Bearer {token}"}}


@pytest.fixture()
def event_payload():
    """A valid event body; pass keyword arguments to change individual fields."""
    from datetime import datetime, timedelta, timezone

    def _payload(**overrides):
        payload = {
            "code": "EVT-001",
            "name": "Rock Night",
            "venue": "Kalinga Stadium",
            "category": "concert",
            "starts_at": (datetime.now(timezone.utc) + timedelta(days=7)).isoformat(),
            "ticket_price": 500,
            "seats_available": 100,
        }
        payload.update(overrides)
        return payload

    return _payload


@pytest.fixture()
def create_event(client, admin, event_payload):
    """Create an event through the API as the admin and return the response body."""

    def _create(**overrides):
        response = client.post("/api/events", json=event_payload(**overrides), headers=admin["headers"])
        assert response.status_code == 201, response.text
        return response.json()

    return _create
