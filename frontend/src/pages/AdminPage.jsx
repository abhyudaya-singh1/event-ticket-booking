import { useCallback, useEffect, useState } from "react";
import Button from "../components/Button";
import EmptyState from "../components/EmptyState";
import Field, { Select, TextInput } from "../components/Field";
import Notice from "../components/Notice";
import Skeleton from "../components/Skeleton";
import { api } from "../lib/api";
import { formatDateTime, formatMoney } from "../lib/format";

const EMPTY_FORM = {
  code: "",
  name: "",
  venue: "",
  category: "concert",
  starts_at: "",
  ticket_price: "",
  seats_available: "",
};

/** <input type="datetime-local"> wants local wall clock, the API wants ISO UTC. */
function toLocalInputValue(isoString) {
  const date = new Date(isoString);
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function AdminPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState(null);
  const [seatInput, setSeatInput] = useState({ eventId: null, seats: "10" });
  const [seatsBusy, setSeatsBusy] = useState(false);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      setEvents(await api.listEvents());
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const update = (field) => (event) =>
    setForm({ ...form, [field]: event.target.value });

  function startEditing(event) {
    setEditingId(event.id);
    setConfirmingDeleteId(null);
    setError("");
    setNotice("");
    setForm({
      code: event.code,
      name: event.name,
      venue: event.venue,
      category: event.category,
      starts_at: toLocalInputValue(event.starts_at),
      ticket_price: String(event.ticket_price),
      seats_available: String(event.seats_available),
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(submitEvent) {
    submitEvent.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    const payload = {
      code: form.code,
      name: form.name,
      venue: form.venue,
      category: form.category,
      starts_at: new Date(form.starts_at).toISOString(),
      ticket_price: Number(form.ticket_price),
      seats_available: Number(form.seats_available),
    };
    try {
      if (editingId) {
        await api.updateEvent(editingId, payload);
        setNotice(`Saved changes to ${payload.name}.`);
      } else {
        await api.createEvent(payload);
        setNotice(`Created ${payload.name}.`);
      }
      resetForm();
      await loadEvents();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(event) {
    setError("");
    setNotice("");
    try {
      await api.deleteEvent(event.id);
      setNotice(`Deleted ${event.name}.`);
      setConfirmingDeleteId(null);
      if (editingId === event.id) resetForm();
      await loadEvents();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  async function handleAddSeats(event) {
    setSeatsBusy(true);
    setError("");
    setNotice("");
    try {
      const updated = await api.addSeats(event.id, Number(seatInput.seats));
      setNotice(`${updated.name} now has ${updated.seats_available} seats available.`);
      setSeatInput({ eventId: null, seats: "10" });
      await loadEvents();
    } catch (seatsError) {
      setError(seatsError.message);
    } finally {
      setSeatsBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="motion-rise">
        <p className="text-2xs font-semibold uppercase text-ink-faint">Admin</p>
        <h1 className="mt-1.5 text-display font-semibold text-ink">Manage events</h1>
        <p className="mt-2 max-w-[52ch] text-sm text-ink-muted">
          Create events, change their details, add seats, or remove them. Events
          with bookings cannot be deleted.
        </p>
      </div>

      <div className="mt-5 space-y-3">
        <Notice>{error}</Notice>
        <Notice tone="success">{notice}</Notice>
      </div>

      <div className="mt-7 grid gap-5 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-start">
        <section
          aria-labelledby="event-form-title"
          className="surface-card motion-rise p-5"
          style={{ "--stagger": 1 }}
        >
          <h2 id="event-form-title" className="text-lg font-semibold text-ink">
            {editingId ? "Edit event" : "New event"}
          </h2>

          <form className="mt-4 space-y-3" onSubmit={handleSubmit}>
            <Field label="Event code">
              <TextInput
                required
                placeholder="EVT-2001"
                value={form.code}
                onChange={update("code")}
              />
            </Field>
            <Field label="Name">
              <TextInput required value={form.name} onChange={update("name")} />
            </Field>
            <Field label="Venue">
              <TextInput required value={form.venue} onChange={update("venue")} />
            </Field>
            <Field label="Category">
              <Select value={form.category} onChange={update("category")}>
                {["concert", "conference", "sports", "theatre"].map((category) => (
                  <option key={category} value={category}>
                    {category[0].toUpperCase() + category.slice(1)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Starts at">
              <TextInput
                type="datetime-local"
                required
                value={form.starts_at}
                onChange={update("starts_at")}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Price ₹">
                <TextInput
                  type="number"
                  min="0"
                  inputMode="numeric"
                  required
                  value={form.ticket_price}
                  onChange={update("ticket_price")}
                />
              </Field>
              <Field label="Seats">
                <TextInput
                  type="number"
                  min="0"
                  inputMode="numeric"
                  required
                  value={form.seats_available}
                  onChange={update("seats_available")}
                />
              </Field>
            </div>

            <div className="flex gap-2 pt-1">
              <Button type="submit" className="flex-1" loading={busy}>
                {editingId ? "Save changes" : "Create event"}
              </Button>
              {editingId && (
                <Button variant="ghost" onClick={resetForm} disabled={busy}>
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </section>

        <section
          aria-labelledby="event-list-title"
          className="surface-card motion-rise overflow-hidden"
          style={{ "--stagger": 2 }}
        >
          <div className="flex items-baseline justify-between gap-3 border-b border-line px-5 py-4">
            <h2 id="event-list-title" className="text-lg font-semibold text-ink">
              Upcoming events
            </h2>
            <span className="text-xs text-ink-faint tabular-nums">
              {loading ? "Loading…" : events.length}
            </span>
          </div>

          {loading && (
            <div className="space-y-3 p-5">
              {[0, 1, 2].map((key) => (
                <div key={key} className="space-y-2">
                  <Skeleton className="h-4 w-2/5" />
                  <Skeleton className="h-3.5 w-3/5" />
                </div>
              ))}
            </div>
          )}

          {!loading && events.length === 0 && (
            <div className="p-5">
              <EmptyState
                title="No upcoming events"
                description="Create the first one with the form beside this list."
              />
            </div>
          )}

          {!loading && events.length > 0 && (
            <ul className="divide-y divide-line">
              {events.map((event) => (
                <li key={event.id} className="px-5 py-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-ink">{event.name}</p>
                      <p className="mt-0.5 truncate text-xs text-ink-faint">
                        {event.code} · {event.venue}
                      </p>
                      <p className="mt-1.5 text-xs text-ink-muted tabular-nums">
                        {formatDateTime(event.starts_at)} · {formatMoney(event.ticket_price)} ·{" "}
                        {event.seats_available} seats
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <Button variant="ghost" size="sm" onClick={() => startEditing(event)}>
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setSeatInput(
                            seatInput.eventId === event.id
                              ? { eventId: null, seats: "10" }
                              : { eventId: event.id, seats: "10" },
                          )
                        }
                        aria-expanded={seatInput.eventId === event.id}
                      >
                        Add seats
                      </Button>
                      {confirmingDeleteId === event.id ? (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setConfirmingDeleteId(null)}
                          >
                            Keep
                          </Button>
                          <Button variant="danger" size="sm" onClick={() => handleDelete(event)}>
                            Confirm delete
                          </Button>
                        </>
                      ) : (
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => setConfirmingDeleteId(event.id)}
                        >
                          Delete
                        </Button>
                      )}
                    </div>
                  </div>

                  {seatInput.eventId === event.id && (
                    <div className="motion-rise mt-3 flex items-end gap-2 rounded-control bg-surface-sunken p-3">
                      <Field label="Seats to add" className="w-28">
                        <TextInput
                          type="number"
                          min="1"
                          inputMode="numeric"
                          value={seatInput.seats}
                          onChange={(changeEvent) =>
                            setSeatInput({ eventId: event.id, seats: changeEvent.target.value })
                          }
                        />
                      </Field>
                      <Button
                        size="sm"
                        loading={seatsBusy}
                        onClick={() => handleAddSeats(event)}
                      >
                        Add
                      </Button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
