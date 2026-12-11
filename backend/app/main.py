"""Application factory for the Event Ticket Booking API."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import sessionmaker

from . import config
from .database import Base, build_engine


def create_app(database_url: str | None = None) -> FastAPI:
    """Build the FastAPI application.

    The database URL is injectable so tests can run against a throwaway file
    database while the running app uses the configured one.
    """
    engine = build_engine(database_url or config.DATABASE_URL)
    Base.metadata.create_all(bind=engine)

    app = FastAPI(title="Event Ticket Booking API", version="1.0.0")
    app.state.engine = engine
    app.state.session_factory = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=config.CORS_ORIGINS,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/api/health", tags=["meta"])
    def health() -> dict:
        return {"status": "ok"}

    return app


app = create_app()
