"""Event endpoints."""
from datetime import date

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from ..deps import get_current_user, get_db, require_admin
from ..models import User
from ..schemas import AddSeatsRequest, EventCreate, EventOut
from ..services.events import EventService

router = APIRouter(prefix="/api/events", tags=["events"])


@router.post("", response_model=EventOut, status_code=201)
def create_event(
    payload: EventCreate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> EventOut:
    """Add a new event (admin only)."""
    return EventOut.model_validate(EventService(db).create(payload, admin))


@router.get("", response_model=list[EventOut])
def list_events(
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[EventOut]:
    """List every upcoming event, soonest first."""
    return [EventOut.model_validate(event) for event in EventService(db).list_upcoming()]


@router.get("/search", response_model=list[EventOut])
def search_events(
    name: str | None = Query(default=None, max_length=200, description="Part of the event name"),
    venue: str | None = Query(default=None, max_length=200, description="Part of the venue"),
    category: str | None = Query(default=None, max_length=50, description="Exact category"),
    start_date: date | None = Query(default=None, description="Earliest event date (UTC)"),
    end_date: date | None = Query(default=None, description="Latest event date (UTC)"),
    min_price: int | None = Query(default=None, ge=0),
    max_price: int | None = Query(default=None, ge=0),
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[EventOut]:
    """Search upcoming events by name, venue, category, date range or price range."""
    events = EventService(db).search(
        name=name,
        venue=venue,
        category=category,
        start_date=start_date,
        end_date=end_date,
        min_price=min_price,
        max_price=max_price,
    )
    return [EventOut.model_validate(event) for event in events]


@router.put("/{event_id}", response_model=EventOut)
def update_event(
    event_id: int,
    payload: EventCreate,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> EventOut:
    """Replace an event's details (admin only)."""
    return EventOut.model_validate(EventService(db).update(event_id, payload))


@router.delete("/{event_id}", status_code=204)
def delete_event(
    event_id: int,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> None:
    """Remove an event (admin only)."""
    EventService(db).delete(event_id)


@router.post("/{event_id}/add-seats", response_model=EventOut)
def add_seats(
    event_id: int,
    payload: AddSeatsRequest,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> EventOut:
    """Add seats to an event (admin only)."""
    return EventOut.model_validate(EventService(db).add_seats(event_id, payload.seats))
