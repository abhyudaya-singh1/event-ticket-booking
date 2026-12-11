import { canBook, hasStarted, seatsLabel } from "../lib/events";
import { formatDateTime, formatMoney } from "../lib/format";

const categoryStyles = {
  concert: "bg-fuchsia-500/15 text-fuchsia-200",
  conference: "bg-sky-500/15 text-sky-200",
  sports: "bg-emerald-500/15 text-emerald-200",
  theatre: "bg-amber-500/15 text-amber-200",
};

export default function EventCard({ event, onBook }) {
  const bookable = canBook(event);
  const started = hasStarted(event);

  return (
    <article className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900/60 p-5 transition hover:border-slate-700">
      <div className="mb-3 flex items-center justify-between gap-3">
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${categoryStyles[event.category] ?? "bg-slate-700/40 text-slate-200"}`}>
          {event.category}
        </span>
        <span className="font-mono text-xs text-slate-500">{event.code}</span>
      </div>

      <h3 className="text-lg font-semibold leading-snug text-white">{event.name}</h3>
      <p className="mt-1 text-sm text-slate-400">{event.venue}</p>

      <dl className="mt-4 space-y-1 text-sm text-slate-300">
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500">When</dt>
          <dd className="text-right">{formatDateTime(event.starts_at)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500">Price</dt>
          <dd className="font-semibold text-white">{formatMoney(event.ticket_price)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500">Seats</dt>
          <dd className={event.seats_available > 0 ? "text-emerald-300" : "text-rose-300"}>{seatsLabel(event)}</dd>
        </div>
      </dl>

      <button
        type="button"
        disabled={!bookable}
        onClick={() => onBook(event)}
        className="mt-5 w-full rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition enabled:hover:bg-indigo-400 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
      >
        {started ? "Already started" : event.seats_available <= 0 ? "Sold out" : "Book tickets"}
      </button>
    </article>
  );
}
