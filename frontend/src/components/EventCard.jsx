import Button from "./Button";
import { canBook, hasStarted, seatsLabel } from "../lib/events";
import { eventImage } from "../lib/eventMedia";
import { formatDateTime, formatMoney } from "../lib/format";

export default function EventCard({ event, onBook, index = 0 }) {
  const bookable = canBook(event);
  const started = hasStarted(event);
  const low = !started && event.seats_available > 0 && event.seats_available <= 10;

  const label = started
    ? "Already started"
    : event.seats_available <= 0
      ? "Sold out"
      : "Book tickets";

  return (
    <article
      className="motion-rise surface-card flex flex-col p-2"
      style={{ "--stagger": Math.min(index, 6) }}
    >
      <div className="relative overflow-hidden rounded-[10px] bg-surface-sunken">
        <img
          src={eventImage(event)}
          alt=""
          width="1200"
          height="800"
          loading={index < 3 ? "eager" : "lazy"}
          decoding="async"
          className="aspect-[16/10] w-full object-cover"
        />
        <span className="absolute left-2.5 top-2.5 rounded-pill bg-ink/75 px-2 py-0.5 text-2xs font-semibold uppercase text-paper backdrop-blur-sm">
          {event.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-3.5 pt-4">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="line-clamp-2 text-lg font-semibold text-ink">{event.name}</h3>
          <span className="shrink-0 font-mono text-2xs tracking-tight text-ink-faint">
            {event.code}
          </span>
        </div>
        <p className="mt-0.5 line-clamp-1 text-sm text-ink-muted">{event.venue}</p>

        <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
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
            data-seats={event.id}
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
          className="mt-4 w-full"
          variant={bookable ? "primary" : "secondary"}
          disabled={!bookable}
          onClick={() => onBook(event)}
        >
          {label}
        </Button>
      </div>
    </article>
  );
}
