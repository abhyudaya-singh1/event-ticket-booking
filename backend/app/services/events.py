"""Event use cases: creation, listing and search."""
from datetime import date, datetime, time

from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..errors import ConflictError, DomainError, NotFoundError
from ..models import Booking, Event, User
from ..schemas import EventCreate
from ..timeutils import utcnow


def _contains(value: str) -> str:
    """Build a LIKE pattern that treats the user's text as literal text."""
    escaped = value.strip().replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
    return f"%{escaped}%"


def get_event_or_404(db: Session, event_id: int) -> Event:
    """Load an event or fail with the shared not-found error."""
    event = db.get(Event, event_id)
    if event is None:
        raise NotFoundError(f"Event {event_id} was not found")
    return event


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

    def list_upcoming(self) -> list[Event]:
        """Every event that has not started yet, soonest first."""
        return self.search()

    def search(
        self,
        *,
        name: str | None = None,
        venue: str | None = None,
        category: str | None = None,
        start_date: date | None = None,
        end_date: date | None = None,
        min_price: int | None = None,
        max_price: int | None = None,
    ) -> list[Event]:
        """Upcoming events matching every supplied filter.

        Dates are inclusive calendar days interpreted in UTC, which matches how
        the API reports start times.
        """
        if min_price is not None and max_price is not None and min_price > max_price:
            raise DomainError("min_price cannot be greater than max_price")

        statement = (
            select(Event)
            .where(Event.starts_at >= utcnow())
            .order_by(Event.starts_at.asc(), Event.id.asc())
        )
        if name:
            statement = statement.where(Event.name.ilike(_contains(name), escape="\\"))
        if venue:
            statement = statement.where(Event.venue.ilike(_contains(venue), escape="\\"))
        if category:
            statement = statement.where(Event.category == category.strip().lower())
        if start_date:
            statement = statement.where(Event.starts_at >= datetime.combine(start_date, time.min))
        if end_date:
            statement = statement.where(Event.starts_at <= datetime.combine(end_date, time.max))
        if min_price is not None:
            statement = statement.where(Event.ticket_price >= min_price)
        if max_price is not None:
            statement = statement.where(Event.ticket_price <= max_price)

        return list(self.db.scalars(statement).all())

    def get_or_404(self, event_id: int) -> Event:
        return get_event_or_404(self.db, event_id)

    def update(self, event_id: int, payload: EventCreate) -> Event:
        """Replace an event's details, keeping its identity and its bookings."""
        event = self.get_or_404(event_id)
        self._reject_duplicate_code(payload.code, exclude_id=event_id)
        for field, value in payload.model_dump().items():
            setattr(event, field, value)
        try:
            self.db.commit()
        except IntegrityError:  # another request took the code first
            self.db.rollback()
            raise ConflictError(f"Event code '{payload.code}' is already in use") from None
        self.db.refresh(event)
        return event

    def add_seats(self, event_id: int, seats: int) -> Event:
        """Increase an event's available seats."""
        event = self.get_or_404(event_id)
        event.seats_available += seats
        self.db.commit()
        self.db.refresh(event)
        return event

    def delete(self, event_id: int) -> None:
        event = self.get_or_404(event_id)
        # Removing an event would orphan the bookings that reference it.
        booking_count = self.db.scalar(
            select(func.count()).select_from(Booking).where(Booking.event_id == event_id)
        )
        if booking_count:
            raise ConflictError("This event has bookings and cannot be deleted")
        self.db.delete(event)
        self.db.commit()

    def _reject_duplicate_code(self, code: str, exclude_id: int | None = None) -> None:
        statement = select(Event).where(Event.code == code)
        if exclude_id is not None:
            # An event may be saved again with the code it already has.
            statement = statement.where(Event.id != exclude_id)
        if self.db.scalar(statement) is not None:
            raise ConflictError(f"Event code '{code}' is already in use")
