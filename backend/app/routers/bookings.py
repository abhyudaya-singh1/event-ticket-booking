"""Booking endpoints."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..deps import get_current_user, get_db
from ..models import User
from ..schemas import BookingCreate, BookingOut
from ..services.bookings import BookingService

router = APIRouter(prefix="/api", tags=["bookings"])


@router.post("/events/{event_id}/book", response_model=BookingOut, status_code=201)
def book_tickets(
    event_id: int,
    payload: BookingCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> BookingOut:
    """Book tickets for an event."""
    booking = BookingService(db).book(event_id, payload.tickets, user)
    return BookingOut.model_validate(booking)


@router.get("/bookings/me", response_model=list[BookingOut])
def my_bookings(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[BookingOut]:
    """The signed-in user's bookings, newest first."""
    return [BookingOut.model_validate(booking) for booking in BookingService(db).list_for_user(user)]


@router.post("/bookings/{booking_id}/cancel", response_model=BookingOut)
def cancel_booking(
    booking_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> BookingOut:
    """Cancel your own booking before the event starts."""
    return BookingOut.model_validate(BookingService(db).cancel(booking_id, user))
