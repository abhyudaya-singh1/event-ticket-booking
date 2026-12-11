import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Button from "../components/Button";
import EmptyState from "../components/EmptyState";
import Notice from "../components/Notice";
import Skeleton from "../components/Skeleton";
import StatusChip from "../components/StatusChip";
import { canCancel } from "../lib/events";
import { api } from "../lib/api";
import { formatDateTime, formatMoney, pluralize } from "../lib/format";

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirmingId, setConfirmingId] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      setBookings(await api.myBookings());
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  async function handleCancel(booking) {
    setBusyId(booking.id);
    setError("");
    setNotice("");
    try {
      await api.cancelBooking(booking.id);
      setNotice(`Cancelled ${booking.event.name}. The seats are back on sale.`);
      setConfirmingId(null);
      await loadBookings();
    } catch (cancelError) {
      setError(cancelError.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="motion-rise">
        <p className="text-2xs font-semibold uppercase text-ink-faint">Account</p>
        <h1 className="mt-1.5 text-display font-semibold text-ink">Your bookings</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Everything you have booked, newest first.
        </p>
      </div>

      <div className="mt-5 space-y-3">
        <Notice>{error}</Notice>
        <Notice tone="success">{notice}</Notice>
      </div>

      <div className="mt-6 space-y-3">
        {loading &&
          [0, 1, 2].map((key) => (
            <div key={key} className="surface-card space-y-3 p-5">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-3.5 w-2/3" />
              <Skeleton className="h-3.5 w-1/3" />
            </div>
          ))}

        {!loading && bookings.length === 0 && !error && (
          <EmptyState
            title="No bookings yet"
            description="When you book a ticket, it shows up here with the seats and the total you paid."
            action={
              <Link
                to="/"
                className="press rounded-control bg-accent px-4 py-2 text-sm font-medium text-accent-ink hover:bg-accent-hover"
              >
                Browse events
              </Link>
            }
          />
        )}

        {!loading &&
          bookings.map((booking, index) => {
            const cancellable = canCancel(booking);
            const confirming = confirmingId === booking.id;

            return (
              <article
                key={booking.id}
                className="motion-rise surface-card p-5"
                style={{ "--stagger": Math.min(index, 5) }}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h2 className="text-lg font-semibold text-ink">
                    {booking.event.name}
                  </h2>
                  <StatusChip status={booking.status} />
                </div>

                <p className="mt-1 text-sm text-ink-muted">
                  {booking.event.venue}
                </p>

                <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
                  <dt className="text-ink-faint">When</dt>
                  <dd className="text-right text-ink-soft tabular-nums">
                    {formatDateTime(booking.event.starts_at)}
                  </dd>
                  <dt className="text-ink-faint">Tickets</dt>
                  <dd className="text-right text-ink-soft tabular-nums">
                    {pluralize(booking.tickets, "ticket")}
                  </dd>
                  <dt className="text-ink-faint">Total paid</dt>
                  <dd className="text-right font-medium text-ink tabular-nums">
                    {formatMoney(booking.total_price)}
                  </dd>
                  <dt className="text-ink-faint">Booked</dt>
                  <dd className="text-right text-ink-soft tabular-nums">
                    {formatDateTime(booking.booked_at)}
                  </dd>
                </dl>

                <div className="mt-4 flex items-center justify-end gap-2 border-t border-line pt-4">
                  {booking.status === "cancelled" ? (
                    <p className="text-xs text-ink-faint">
                      Cancelled on {formatDateTime(booking.cancelled_at)}
                    </p>
                  ) : !cancellable ? (
                    <p className="text-xs text-ink-faint">
                      This event has started, so the booking can no longer be cancelled.
                    </p>
                  ) : confirming ? (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setConfirmingId(null)}
                        disabled={busyId === booking.id}
                      >
                        Keep it
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        loading={busyId === booking.id}
                        onClick={() => handleCancel(booking)}
                      >
                        Confirm cancellation
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => setConfirmingId(booking.id)}
                    >
                      Cancel booking
                    </Button>
                  )}
                </div>
              </article>
            );
          })}
      </div>
    </main>
  );
}
