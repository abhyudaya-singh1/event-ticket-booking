import { useState } from "react";
import Alert from "./Alert";
import { maxTicketsFor } from "../lib/events";
import { formatDateTime, formatMoney } from "../lib/format";

export default function BookingDialog({ event, onClose, onConfirm }) {
  const limit = maxTicketsFor(event);
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(submitEvent) {
    submitEvent.preventDefault();
    setBusy(true);
    setError("");
    try {
      await onConfirm(event, tickets);
      onClose();
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-20 grid place-items-center bg-slate-950/80 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Book tickets for ${event.name}`}
        className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl"
        onClick={(clickEvent) => clickEvent.stopPropagation()}
      >
        <h2 className="text-lg font-semibold text-white">Book tickets</h2>
        <p className="mt-1 text-sm text-slate-400">
          {event.name} · {formatDateTime(event.starts_at)}
        </p>

        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-slate-300">
            How many tickets?
            <input
              type="number"
              min="1"
              max={limit}
              value={tickets}
              onChange={(changeEvent) => setTickets(Number(changeEvent.target.value))}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-indigo-400"
            />
          </label>

          <div className="flex items-center justify-between rounded-lg bg-slate-950/70 px-4 py-3 text-sm">
            <span className="text-slate-400">Total</span>
            <span className="text-base font-semibold text-white">{formatMoney(event.ticket_price * tickets)}</span>
          </div>

          <Alert>{error}</Alert>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 hover:border-slate-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition enabled:hover:bg-indigo-400 disabled:opacity-60"
            >
              {busy ? "Booking…" : "Confirm booking"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
