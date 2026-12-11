import { useCallback, useEffect, useState } from "react";
import Alert from "../components/Alert";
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
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState(null);
  const [seatInput, setSeatInput] = useState({ eventId: null, seats: 10 });

  const loadEvents = useCallback(async () => {
    try {
      setEvents(await api.listEvents());
    } catch (loadError) {
      setError(loadError.message);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  function update(field) {
    return (event) => setForm({ ...form, [field]: event.target.value });
  }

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
        setNotice(`Updated ${payload.name}.`);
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
    setError("");
    setNotice("");
    try {
      const updated = await api.addSeats(event.id, Number(seatInput.seats));
      setNotice(`${event.name} now has ${updated.seats_available} seats available.`);
      setSeatInput({ eventId: null, seats: 10 });
      await loadEvents();
    } catch (seatsError) {
      setError(seatsError.message);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-white">Manage events</h1>
      <p className="mt-1 text-sm text-slate-400">Create events, change their details, add seats or remove them.</p>

      <div className="mt-4 space-y-3">
        <Alert>{error}</Alert>
        <Alert variant="success">{notice}</Alert>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,360px)_1fr]">
        <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <h2 className="font-semibold text-white">{editingId ? "Edit event" : "New event"}</h2>
          <form className="mt-4 space-y-3" onSubmit={handleSubmit}>
            <label className="block text-sm text-slate-300">
              Event code
              <input
                required
                value={form.code}
                onChange={update("code")}
                placeholder="EVT-2001"
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-indigo-400"
              />
            </label>
            <label className="block text-sm text-slate-300">
              Name
              <input
                required
                value={form.name}
                onChange={update("name")}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-indigo-400"
              />
            </label>
            <label className="block text-sm text-slate-300">
              Venue
              <input
                required
                value={form.venue}
                onChange={update("venue")}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-indigo-400"
              />
            </label>
            <label className="block text-sm text-slate-300">
              Category
              <select
                value={form.category}
                onChange={update("category")}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-indigo-400"
              >
                {["concert", "conference", "sports", "theatre"].map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm text-slate-300">
              Starts at
              <input
                type="datetime-local"
                required
                value={form.starts_at}
                onChange={update("starts_at")}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-indigo-400"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm text-slate-300">
                Ticket price (₹)
                <input
                  type="number"
                  min="0"
                  required
                  value={form.ticket_price}
                  onChange={update("ticket_price")}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-indigo-400"
                />
              </label>
              <label className="block text-sm text-slate-300">
                Seats
                <input
                  type="number"
                  min="0"
                  required
                  value={form.seats_available}
                  onChange={update("seats_available")}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-indigo-400"
                />
              </label>
            </div>

            <div className="flex gap-3 pt-1">
              <button
                type="submit"
                disabled={busy}
                className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition enabled:hover:bg-indigo-400 disabled:opacity-60"
              >
                {busy ? "Saving…" : editingId ? "Save changes" : "Create event"}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 hover:border-slate-500"
                >
                  Cancel edit
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/40">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-900/80 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Event</th>
                <th className="px-4 py-3">When</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Seats</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {events.map((event) => (
                <tr key={event.id} className="align-top">
                  <td className="px-4 py-3">
                    <p className="font-medium text-white">{event.name}</p>
                    <p className="text-xs text-slate-500">
                      {event.code} · {event.venue}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-slate-300">{formatDateTime(event.starts_at)}</td>
                  <td className="px-4 py-3 text-slate-300">{formatMoney(event.ticket_price)}</td>
                  <td className="px-4 py-3 text-slate-300">{event.seats_available}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => startEditing(event)}
                        className="rounded-md border border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-slate-500"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setSeatInput({ eventId: event.id, seats: 10 })}
                        className="rounded-md border border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-slate-500"
                      >
                        Add seats
                      </button>
                      {confirmingDeleteId === event.id ? (
                        <button
                          type="button"
                          onClick={() => handleDelete(event)}
                          className="rounded-md bg-rose-500/90 px-2.5 py-1 text-xs font-semibold text-white"
                        >
                          Confirm delete
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmingDeleteId(event.id)}
                          className="rounded-md border border-rose-500/40 px-2.5 py-1 text-xs font-medium text-rose-300 hover:bg-rose-500/10"
                        >
                          Delete
                        </button>
                      )}
                    </div>

                    {seatInput.eventId === event.id && (
                      <div className="mt-2 flex items-center justify-end gap-2">
                        <input
                          type="number"
                          min="1"
                          value={seatInput.seats}
                          onChange={(changeEvent) => setSeatInput({ eventId: event.id, seats: changeEvent.target.value })}
                          aria-label={`Seats to add to ${event.name}`}
                          className="w-20 rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddSeats(event)}
                          className="rounded-md bg-emerald-500/90 px-2.5 py-1 text-xs font-semibold text-slate-950"
                        >
                          Add
                        </button>
                        <button
                          type="button"
                          onClick={() => setSeatInput({ eventId: null, seats: 10 })}
                          className="text-xs text-slate-400 hover:text-slate-200"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {events.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-400">
                    No upcoming events yet. Create the first one on the left.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      </div>
    </main>
  );
}
