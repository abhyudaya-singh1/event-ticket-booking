"""Event use cases: creation, editing, listing and search."""
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..errors import ConflictError
from ..models import Event, User
from ..schemas import EventCreate


class EventService:
    """All event rules in one place, independent of HTTP."""

    def __init__(self, db: Session) -> None:
        self.db = db

    def create(self, payload: EventCreate, admin: User) -> Event:
        self._reject_duplicate_code(payload.code)
        event = Event(**payload.model_dump(), created_by=admin.id)
        self.db.add(event)
        try:
            self.db.commit()
        except IntegrityError:  # another request inserted the same code first
            self.db.rollback()
            raise ConflictError(f"Event code '{payload.code}' is already in use") from None
        self.db.refresh(event)
        return event

    def _reject_duplicate_code(self, code: str) -> None:
        if self.db.scalar(select(Event).where(Event.code == code)) is not None:
            raise ConflictError(f"Event code '{code}' is already in use")
