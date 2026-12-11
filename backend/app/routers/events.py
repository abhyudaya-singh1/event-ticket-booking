"""Event endpoints."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..deps import get_db, require_admin
from ..models import User
from ..schemas import EventCreate, EventOut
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
