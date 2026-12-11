"""Booking use cases."""
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..errors import ConflictError, DomainError, ForbiddenError, NotFoundError
from ..models import BOOKING_CANCELLED, BOOKING_CONFIRMED, Booking, Event, User
from ..timeutils import utcnow


class BookingService:
    """Booking rules, kept out of the HTTP layer."""

    def __init__(self, db: Session) -> None:
        self.db = db

    def book(self, event_id: int, tickets: int, user: User) -> Booking:
        """Reserve tickets, rejecting anything the brief says is invalid.

        The seat decrement and the booking row are written in one transaction,
        so a failed booking can never leave seats missing.
        """
        event = self._event_or_404(event_id)
        if event.starts_at <= utcnow():
            raise DomainError("This event has already started and can no longer be booked")
        if tickets < 1:
            raise DomainError("You must book at least one ticket")
        if tickets > event.seats_available:
            raise DomainError(
                f"Only {event.seats_available} seat(s) available for this event"
            )

        event.seats_available -= tickets
        booking = Booking(
            user_id=user.id,
            event_id=event.id,
            tickets=tickets,
            unit_price=event.ticket_price,
            total_price=event.ticket_price * tickets,
            status=BOOKING_CONFIRMED,
        )
        self.db.add(booking)
        self.db.commit()
        self.db.refresh(booking)
        return booking

    def cancel(self, booking_id: int, user: User) -> Booking:
        """Cancel a booking and give its seats back."""
        booking = self.db.get(Booking, booking_id)
        if booking is None:
            raise NotFoundError(f"Booking {booking_id} was not found")
        if booking.user_id != user.id:
            raise ForbiddenError("You can only cancel your own bookings")
        if booking.status == BOOKING_CANCELLED:
            raise ConflictError("This booking has already been cancelled")
        if booking.event.starts_at <= utcnow():
            raise DomainError("This event has already started, so the booking can no longer be cancelled")

        booking.status = BOOKING_CANCELLED
        booking.cancelled_at = utcnow()
        booking.event.seats_available += booking.tickets
        self.db.commit()
        self.db.refresh(booking)
        return booking

    def list_for_user(self, user: User) -> list[Booking]:
        statement = (
            select(Booking)
            .where(Booking.user_id == user.id)
            .order_by(Booking.booked_at.desc(), Booking.id.desc())
        )
        return list(self.db.scalars(statement).all())

    def _event_or_404(self, event_id: int) -> Event:
        event = self.db.get(Event, event_id)
        if event is None:
            raise NotFoundError(f"Event {event_id} was not found")
        return event
