"""Database engine and declarative base.

The application always talks to a real, file-backed database (SQLite by default),
so data survives a restart and the tests exercise the same storage engine as
production. Tests point the same code at a temporary file database.
"""
import os

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    """Declarative base for all ORM models."""


def build_engine(database_url: str):
    """Create an engine, ensuring the SQLite directory exists."""
    if database_url.startswith("sqlite"):
        path = database_url.replace("sqlite:///", "", 1)
        if path and path != ":memory:":
            os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
        return create_engine(database_url, connect_args={"check_same_thread": False})
    return create_engine(database_url, pool_pre_ping=True)
