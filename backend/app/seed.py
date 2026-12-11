"""Create an administrator account and some sample events.

Run it once after installing the backend:

    python -m app.seed

It is safe to run again: an existing admin is left alone and events are only
created when the events table is empty.
"""
import os
from datetime import timedelta

from sqlalchemy import func, select
from sqlalchemy.orm import sessionmaker

from . import config
from .database import Base, build_engine
from .models import ROLE_ADMIN, Event, User
from .security import hash_password
from .timeutils import utcnow

DEFAULT_ADMIN_EMAIL = "admin@tickets.dev"
DEFAULT_ADMIN_PASSWORD = "Admin@12345"

_SAMPLE_EVENTS = (
    {"code": "EVT-1001", "name": "Sunset Rock Night", "venue": "Kalinga Stadium, Bhubaneswar",
     "category": "concert", "ticket_price": 750, "seats_available": 250, "days_ahead": 12, "hour": 19},
    {"code": "EVT-1002", "name": "DevOps Days Conference", "venue": "KIIT Convention Centre, Bhubaneswar",
     "category": "conference", "ticket_price": 1500, "seats_available": 180, "days_ahead": 25, "hour": 10},
    {"code": "EVT-1003", "name": "Odisha Cricket League Final", "venue": "Barabati Stadium, Cuttack",
     "category": "sports", "ticket_price": 1200, "seats_available": 400, "days_ahead": 9, "hour": 18},
    {"code": "EVT-1004", "name": "Rangmanch: A Hindi Play", "venue": "Rabindra Mandap, Bhubaneswar",
     "category": "theatre", "ticket_price": 350, "seats_available": 120, "days_ahead": 4, "hour": 19},
    {"code": "EVT-1005", "name": "Indie Music Evening", "venue": "Bhubaneswar Club Lawns",
     "category": "concert", "ticket_price": 450, "seats_available": 60, "days_ahead": 17, "hour": 20},
)


def seed(database_url: str | None = None, admin_email: str | None = None, admin_password: str | None = None) -> dict:
    """Create the admin account and sample events if they are missing."""
    engine = build_engine(database_url or config.DATABASE_URL)
    Base.metadata.create_all(bind=engine)
    session = sessionmaker(bind=engine, expire_on_commit=False)()

    try:
        email = (admin_email or os.getenv("ADMIN_EMAIL") or DEFAULT_ADMIN_EMAIL).strip().lower()
        password = admin_password or os.getenv("ADMIN_PASSWORD") or DEFAULT_ADMIN_PASSWORD

        admin = session.scalar(select(User).where(User.email == email))
        admin_created = False
        if admin is None:
            admin = User(
                email=email,
                full_name="Event Admin",
                password_hash=hash_password(password),
                role=ROLE_ADMIN,
            )
            session.add(admin)
            session.flush()
            admin_created = True

        events_created = 0
        if session.scalar(select(func.count()).select_from(Event)) == 0:
            now = utcnow()
            for sample in _SAMPLE_EVENTS:
                starts_at = (now + timedelta(days=sample["days_ahead"])).replace(
                    hour=sample["hour"], minute=0, second=0, microsecond=0
                )
                session.add(
                    Event(
                        code=sample["code"],
                        name=sample["name"],
                        venue=sample["venue"],
                        category=sample["category"],
                        starts_at=starts_at,
                        ticket_price=sample["ticket_price"],
                        seats_available=sample["seats_available"],
                        created_by=admin.id,
                    )
                )
                events_created += 1

        session.commit()
        return {"admin_created": admin_created, "admin_email": email, "events_created": events_created}
    finally:
        session.close()


if __name__ == "__main__":  # pragma: no cover - manual setup step
    print(seed())
