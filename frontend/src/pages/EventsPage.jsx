import { useCallback, useEffect, useMemo, useState } from "react";
import Alert from "../components/Alert";
import BookingDialog from "../components/BookingDialog";
import EventCard from "../components/EventCard";
import { api } from "../lib/api";

const EMPTY_FILTERS = {
  name: "",
  venue: "",
  category: "",
  start_date: "",
  end_date: "",
  min_price: "",
  max_price: "",
};

const CATEGORIES = ["", "concert", "conference", "sports", "theatre"];

export default function EventsPage() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [bookingEvent, setBookingEvent] = useState(null);

  const hasFilters = useMemo(() => Object.values(filters).some((value) => value !== ""), [filters]);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setEvents(hasFilters ? await api.searchEvents(filters) : await api.listEvents());
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, [filters, hasFilters]);

  useEffect(() => {
    // Typing in a filter should not fire one request per keystroke.
    const timer = setTimeout(loadEvents, hasFilters ? 300 : 0);
    return () => clearTimeout(timer);
  }, [loadEvents, hasFilters]);

  function update(field) {
    return (event) => setFilters({ ...filters, [field]: event.target.value });
  }

  async function handleBook(event, tickets) {
    const booking = await api.book(event.id, tickets);
    setNotice(`Booked ${booking.tickets} ticket(s) for ${booking.event.name}.`);
    await loadEvents();
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-white">Upcoming events</h1>
          <p className="mt-1 text-sm text-slate-400">Find something worth leaving the house for.</p>
        </div>
        <span className="text-sm text-slate-500">{loading ? "Loading…" : `${events.length} event(s)`}</span>
      </div>

      <section className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="search"
            placeholder="Search by name"
            value={filters.name}
            onChange={update("name")}
            aria-label="Search by name"
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-indigo-400"
          />
          <input
            type="search"
            placeholder="Venue"
            value={filters.venue}
            onChange={update("venue")}
            aria-label="Venue"
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-indigo-400"
          />
          <select
            value={filters.category}
            onChange={update("category")}
            aria-label="Category"
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm capitalize text-white outline-none focus:border-indigo-400"
          >
            {CATEGORIES.map((category) => (
              <option key={category || "all"} value={category}>
                {category || "All categories"}
              </option>
            ))}
          </select>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="0"
              placeholder="Min ₹"
              value={filters.min_price}
              onChange={update("min_price")}
              aria-label="Minimum price"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-indigo-400"
            />
            <span className="text-slate-500">–</span>
            <input
              type="number"
              min="0"
              placeholder="Max ₹"
              value={filters.max_price}
              onChange={update("max_price")}
              aria-label="Maximum price"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-indigo-400"
            />
          </div>
          <label className="text-xs text-slate-400">
            From
            <input
              type="date"
              value={filters.start_date}
              onChange={update("start_date")}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-indigo-400"
            />
          </label>
          <label className="text-xs text-slate-400">
            To
            <input
              type="date"
              value={filters.end_date}
              onChange={update("end_date")}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-indigo-400"
            />
          </label>
          <div className="flex items-end">
            <button
              type="button"
              onClick={() => setFilters(EMPTY_FILTERS)}
              className="w-full rounded-lg border border-slate-700 px-3 py-2 text-sm font-medium text-slate-200 hover:border-slate-500"
            >
              Clear filters
            </button>
          </div>
        </div>
      </section>

      <div className="mt-4 space-y-3">
        <Alert>{error}</Alert>
        <Alert variant="success">{notice}</Alert>
      </div>

      {!loading && events.length === 0 && !error && (
        <p className="mt-10 rounded-2xl border border-dashed border-slate-800 px-6 py-12 text-center text-slate-400">
          No events match those filters yet.
        </p>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {events.map((event) => (
          <EventCard key={event.id} event={event} onBook={setBookingEvent} />
        ))}
      </div>

      {bookingEvent && (
        <BookingDialog event={bookingEvent} onClose={() => setBookingEvent(null)} onConfirm={handleBook} />
      )}
    </main>
  );
}
