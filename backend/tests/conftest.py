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
