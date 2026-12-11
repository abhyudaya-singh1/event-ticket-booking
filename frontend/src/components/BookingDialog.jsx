import { useEffect, useState } from "react";
import Button from "./Button";
import Modal from "./Modal";
import Notice from "./Notice";
import { maxTicketsFor } from "../lib/events";
import { formatDateTime, formatMoney } from "../lib/format";

export default function BookingDialog({ event, onClose, onConfirm }) {
  const limit = maxTicketsFor(event);
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(true);

  useEffect(() => {
    setTickets(1);
    setError("");
  }, [event]);

  const step = (delta) => {
    setTickets((current) => Math.min(limit, Math.max(1, current + delta)));
  };

  async function handleSubmit(submitEvent) {
    submitEvent.preventDefault();
    setBusy(true);
    setError("");
    try {
      await onConfirm(event, tickets);
      // Closing runs the exit timeline; the parent unmounts after it finishes.
      setOpen(false);
    } catch (submitError) {
      setError(submitError.message);
      setBusy(false);
    }
  }

  return (
    <Modal
      open={open}
      onRequestClose={() => {
        if (!busy) setOpen(false);
      }}
      onClose={onClose}
      labelledBy="booking-dialog-title"
    >
      <div className="surface-card overflow-hidden">
        <div className="p-5 sm:p-6">
          <h2 id="booking-dialog-title" className="text-xl font-semibold text-ink">
            Book tickets
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            {event.name}
          </p>
          <p className="text-sm text-ink-faint tabular-nums">
            {formatDateTime(event.starts_at)} · {event.venue}
          </p>

          <form className="mt-6" onSubmit={handleSubmit}>
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-ink-soft">Tickets</span>
              <div className="flex items-center gap-1 rounded-control bg-surface-sunken p-1">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  disabled={tickets <= 1 || busy}
                  aria-label="One ticket fewer"
                  className="press grid size-8 place-items-center rounded-[6px] bg-surface text-base text-ink shadow-hairline disabled:opacity-40"
                >
                  −
                </button>
                <input
                  type="number"
                  min={1}
                  max={limit}
                  value={tickets}
                  onChange={(changeEvent) => {
                    const next = Number(changeEvent.target.value);
                    setTickets(Number.isFinite(next) ? Math.min(limit, Math.max(1, next)) : 1);
                  }}
                  aria-label="Number of tickets"
                  className="no-spin w-12 bg-transparent text-center text-base font-medium tabular-nums text-ink outline-none"
                />
                <button
                  type="button"
                  onClick={() => step(1)}
                  disabled={tickets >= limit || busy}
                  aria-label="One ticket more"
                  className="press grid size-8 place-items-center rounded-[6px] bg-surface text-base text-ink shadow-hairline disabled:opacity-40"
                >
                  +
                </button>
              </div>
            </div>

            <div className="mt-5 flex items-baseline justify-between border-t border-line pt-4">
              <span className="text-sm text-ink-muted">
                {tickets} × {formatMoney(event.ticket_price)}
              </span>
              <span className="text-xl font-semibold text-ink tabular-nums">
                {formatMoney(event.ticket_price * tickets)}
              </span>
            </div>

            <div className="mt-4">
              <Notice>{error}</Notice>
            </div>

            <div className="mt-5 flex gap-2">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => setOpen(false)}
                disabled={busy}
              >
                Cancel
              </Button>
              <Button type="submit" variant="accent" className="flex-1" loading={busy}>
                {busy ? "Booking" : "Confirm booking"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </Modal>
  );
}
