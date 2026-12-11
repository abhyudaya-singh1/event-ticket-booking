import { useCallback, useEffect, useMemo, useState } from "react";
import BookingDialog from "../components/BookingDialog";
import Button from "../components/Button";
import EmptyState from "../components/EmptyState";
import EventCard from "../components/EventCard";
import Field, { Select, TextInput } from "../components/Field";
import Notice from "../components/Notice";
import { CardSkeleton } from "../components/Skeleton";
import { api } from "../lib/api";
import { cx } from "../lib/cx";
import { pluralize } from "../lib/format";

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
  const [filtersOpen, setFiltersOpen] = useState(false);

  const hasFilters = useMemo(
    () => Object.values(filters).some((value) => value !== ""),
    [filters],
  );

  // On a phone the filters would be a screen of inputs, so the less-used half
  // stays behind a disclosure. Above `sm` they are always visible.
  const extraFilterCount = useMemo(
    () =>
      ["category", "min_price", "max_price", "start_date", "end_date"].filter(
        (field) => filters[field] !== "",
      ).length,
    [filters],
  );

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

  const update = (field) => (event) =>
    setFilters({ ...filters, [field]: event.target.value });

  async function handleBook(event, tickets) {
    const booking = await api.book(event.id, tickets);
    setNotice(
      `Booked ${pluralize(booking.tickets, "ticket")} for ${booking.event.name}.`,
    );
    await loadEvents();
  }

  const showSkeletons = loading && events.length === 0;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <div className="motion-rise min-w-0">
          <p className="text-2xs font-semibold uppercase text-ink-faint">Browse</p>
          <h1 className="mt-1.5 text-display font-semibold text-ink">
            Upcoming events
          </h1>
        </div>
        <p className="w-full shrink-0 text-sm text-ink-muted tabular-nums sm:w-auto sm:text-right" aria-live="polite">
          {loading ? "Searching…" : pluralize(events.length, "event")}
        </p>
      </div>

      <section
        aria-label="Filter events"
        className="surface-card motion-rise mt-7 p-4 sm:p-5"
        style={{ "--stagger": 1 }}
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Name">
            <TextInput
              type="search"
              placeholder="Search by name"
              value={filters.name}
              onChange={update("name")}
            />
          </Field>
          <Field label="Venue">
            <TextInput
              type="search"
              placeholder="Any venue"
              value={filters.venue}
              onChange={update("venue")}
            />
          </Field>
          <div className={cx("contents", !filtersOpen && "hidden sm:contents")}>
            <Field label="Category">
              <Select value={filters.category} onChange={update("category")}>
                {CATEGORIES.map((category) => (
                  <option key={category || "all"} value={category}>
                    {category ? category[0].toUpperCase() + category.slice(1) : "All categories"}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Min ₹">
                <TextInput
                  type="number"
                  min="0"
                  inputMode="numeric"
                  placeholder="0"
                  value={filters.min_price}
                  onChange={update("min_price")}
                />
              </Field>
              <Field label="Max ₹">
                <TextInput
                  type="number"
                  min="0"
                  inputMode="numeric"
                  placeholder="Any"
                  value={filters.max_price}
                  onChange={update("max_price")}
                />
              </Field>
            </div>
            <Field label="From">
              <TextInput
                type="date"
                value={filters.start_date}
                onChange={update("start_date")}
              />
            </Field>
            <Field label="To">
              <TextInput
                type="date"
                value={filters.end_date}
                onChange={update("end_date")}
              />
            </Field>
          </div>
          <div className="flex items-center gap-2 sm:col-span-2 sm:items-end lg:col-span-2 lg:justify-end">
            <button
              type="button"
              onClick={() => setFiltersOpen((open) => !open)}
              aria-expanded={filtersOpen}
              className="press h-10 rounded-control px-3 text-sm font-medium text-ink-soft hover:bg-ink/5 sm:hidden"
            >
              {filtersOpen
                ? "Fewer filters"
                : `More filters${extraFilterCount ? ` (${extraFilterCount})` : ""}`}
            </button>
            <Button
              variant="ghost"
              className="flex-1 sm:flex-none"
              onClick={() => setFilters(EMPTY_FILTERS)}
              disabled={!hasFilters}
            >
              Clear filters
            </Button>
          </div>
        </div>
      </section>

      <div className="mt-4 space-y-3">
        <Notice>{error}</Notice>
        <Notice tone="success">{notice}</Notice>
      </div>

      <section aria-live="polite" aria-busy={loading} className="mt-6">
        {showSkeletons && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((key) => (
              <CardSkeleton key={key} />
            ))}
          </div>
        )}

        {!showSkeletons && !error && events.length === 0 && (
          <EmptyState
            title="No events match those filters"
            description="Try a different name, a wider price range, or clear the filters to see everything coming up."
            action={
              hasFilters ? (
                <Button variant="secondary" onClick={() => setFilters(EMPTY_FILTERS)}>
                  Clear filters
                </Button>
              ) : null
            }
          />
        )}

        {!showSkeletons && events.length > 0 && (
          <div
            className={
              "grid gap-4 transition-opacity duration-200 sm:grid-cols-2 lg:grid-cols-3 " +
              (loading ? "opacity-60" : "opacity-100")
            }
          >
            {events.map((event, index) => (
              <EventCard
                key={event.id}
                event={event}
                index={index}
                onBook={setBookingEvent}
              />
            ))}
          </div>
        )}
      </section>

      {bookingEvent && (
        <BookingDialog
          event={bookingEvent}
          onClose={() => setBookingEvent(null)}
          onConfirm={handleBook}
        />
      )}
    </main>
  );
}
