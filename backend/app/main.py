"""Application factory for the Event Ticket Booking API."""
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.orm import sessionmaker

from . import config
from .database import Base, build_engine
from .errors import DomainError
from .routers import auth, bookings, events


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

    @app.exception_handler(DomainError)
    async def domain_error_handler(_: Request, exc: DomainError) -> JSONResponse:
        """Render business-rule violations as a single clear message."""
        return JSONResponse(status_code=exc.status_code, content={"detail": exc.message})

    app.include_router(auth.router)
    app.include_router(events.router)
    app.include_router(bookings.router)

    @app.get("/api/health", tags=["meta"])
    def health() -> dict:
        return {"status": "ok"}

    return app


app = create_app()
