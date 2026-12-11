import Button from "./Button";
import { canBook, hasStarted, seatsLabel } from "../lib/events";
import { formatDateTime, formatMoney } from "../lib/format";

export default function EventCard({ event, onBook, index = 0 }) {
  const bookable = canBook(event);
  const started = hasStarted(event);
  const low = !started && event.seats_available > 0 && event.seats_available <= 10;

  const label = started ? "Already started" : event.seats_available <= 0 ? "Sold out" : "Book tickets";

  return (
    <article
      className="motion-rise surface-card flex flex-col p-5"
      style={{ "--stagger": Math.min(index, 6) }}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-2xs font-semibold uppercase text-accent">
          {event.category}
        </span>
        <span className="font-mono text-2xs tracking-tight text-ink-faint">
          {event.code}
        </span>
      </div>

      <h3 className="mt-2.5 line-clamp-2 text-lg font-semibold text-ink">
        {event.name}
      </h3>
      <p className="mt-0.5 line-clamp-1 text-sm text-ink-muted">{event.venue}</p>

      <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
        <dt className="text-ink-faint">When</dt>
        <dd className="text-right text-ink-soft tabular-nums">
          {formatDateTime(event.starts_at)}
        </dd>
        <dt className="text-ink-faint">Price</dt>
        <dd className="text-right font-medium text-ink tabular-nums">
          {formatMoney(event.ticket_price)}
        </dd>
        <dt className="text-ink-faint">Seats</dt>
        <dd
          className={
            event.seats_available <= 0
              ? "text-right font-medium text-danger tabular-nums"
              : low
                ? "text-right font-medium text-accent tabular-nums"
                : "text-right text-ink-soft tabular-nums"
          }
        >
          {seatsLabel(event)}
        </dd>
      </dl>

      <Button
        className="mt-5 w-full"
        variant={bookable ? "primary" : "secondary"}
        disabled={!bookable}
        onClick={() => onBook(event)}
      >
        {label}
      </Button>
    </article>
  );
}
