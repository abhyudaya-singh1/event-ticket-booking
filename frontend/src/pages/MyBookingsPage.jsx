import { useCallback, useEffect, useState } from "react";
import Alert from "../components/Alert";
import { canCancel } from "../lib/events";
import { api } from "../lib/api";
import { formatDateTime, formatMoney } from "../lib/format";

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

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
    setError("");
    setNotice("");
    try {
      await api.cancelBooking(booking.id);
      setNotice(`Booking for ${booking.event.name} cancelled. The seats are back on sale.`);
      await loadBookings();
    } catch (cancelError) {
      setError(cancelError.message);
    }
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-white">My bookings</h1>
      <p className="mt-1 text-sm text-slate-400">Everything you have booked, newest first.</p>

      <div className="mt-4 space-y-3">
        <Alert>{error}</Alert>
        <Alert variant="success">{notice}</Alert>
      </div>

      {loading && <p className="mt-8 text-slate-400">Loading your bookings…</p>}

      {!loading && bookings.length === 0 && (
        <p className="mt-10 rounded-2xl border border-dashed border-slate-800 px-6 py-12 text-center text-slate-400">
          You have not booked anything yet.
        </p>
      )}

      <ul className="mt-6 space-y-4">
        {bookings.map((booking) => {
          const cancellable = canCancel(booking);
          return (
            <li
              key={booking.id}
              className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-semibold text-white">{booking.event.name}</h2>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      booking.status === "confirmed"
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-slate-700/50 text-slate-300"
                    }`}
                  >
                    {booking.status}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-400">
                  {booking.event.venue} · {formatDateTime(booking.event.starts_at)}
                </p>
                <p className="mt-2 text-sm text-slate-300">
                  {booking.tickets} ticket(s) · {formatMoney(booking.total_price)} · booked {formatDateTime(booking.booked_at)}
                </p>
              </div>

              <button
                type="button"
                disabled={!cancellable}
                onClick={() => handleCancel(booking)}
                className="shrink-0 rounded-lg border border-rose-500/40 px-4 py-2 text-sm font-semibold text-rose-300 transition enabled:hover:bg-rose-500/10 disabled:cursor-not-allowed disabled:border-slate-800 disabled:text-slate-600"
              >
                {booking.status === "cancelled" ? "Cancelled" : cancellable ? "Cancel booking" : "Cannot cancel"}
              </button>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
