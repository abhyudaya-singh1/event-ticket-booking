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
