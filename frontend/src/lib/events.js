/** Pure rules shared by the event list, the booking dialog and My Bookings. */

export function hasStarted(event, now = new Date()) {
  return new Date(event.starts_at).getTime() <= now.getTime();
}

export function isSoldOut(event) {
  return event.seats_available <= 0;
}

/** The brief: the Book button is disabled when sold out or already started. */
export function canBook(event, now = new Date()) {
  return !hasStarted(event, now) && !isSoldOut(event);
}

/** A booking can be cancelled while it is confirmed and the event has not started. */
export function canCancel(booking, now = new Date()) {
  return booking.status === "confirmed" && !hasStarted(booking.event, now);
}

export function seatsLabel(event) {
  if (isSoldOut(event)) return "Sold out";
  if (event.seats_available === 1) return "1 seat left";
  return `${event.seats_available} seats left`;
}

export function maxTicketsFor(event) {
  return Math.max(0, Math.min(event.seats_available, 10));
}
