import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Pencil,
  PlusCircle,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import {
  addEventSeats,
  deleteEvent,
  fetchEvents,
} from "../../api/eventApi";
import { AddSeatsModal } from "../../components/admin/AddSeatsModal";
import { EmptyState } from "../../components/common/EmptyState";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { LoadingSpinner } from "../../components/common/LoadingSpinner";
import { StatusBadge } from "../../components/common/StatusBadge";
import {
  formatCurrency,
  formatDateTimeFull,
  getAvailabilityMeta,
} from "../../utils/formatters";

export function EventManagementPage() {
  const [events, setEvents] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const [seatModalEvent, setSeatModalEvent] = useState(null);
  const [addingSeats, setAddingSeats] = useState(false);
  const [seatError, setSeatError] = useState("");

  async function loadAllEvents() {
    try {
      setLoading(true);
      setError("");
      const data = await fetchEvents({ includePast: "true" });
      setEvents(data.events || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAllEvents();
  }, []);

  async function handleDelete(event) {
    if (
      !window.confirm(
        `Delete "${event.name}" (${event.eventCode})? This cannot be undone.`
      )
    ) {
      return;
    }
    try {
      setError("");
      setFeedback("");
      await deleteEvent(event._id);
      setEvents((prev) => prev.filter((item) => item._id !== event._id));
      setFeedback(`Deleted event "${event.name}".`);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddSeats(eventId, seats) {
    try {
      setAddingSeats(true);
      setSeatError("");
      const res = await addEventSeats(eventId, seats);
      setEvents((prev) =>
        prev.map((item) => (item._id === eventId ? res.event : item))
      );
      setFeedback(
        `Added ${seats} seats to "${res.event.name}" (Total available: ${res.event.availableSeats}).`
      );
      setSeatModalEvent(null);
    } catch (err) {
      setSeatError(err.message);
    } finally {
      setAddingSeats(false);
    }
  }

  const filteredEvents = events.filter((ev) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      ev.name.toLowerCase().includes(q) ||
      ev.eventCode.toLowerCase().includes(q) ||
      ev.venue.toLowerCase().includes(q) ||
      ev.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-rose-600">
            Catalog Management
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Manage Events
          </h1>
        </div>

        <Link
          to="/admin/events/new"
          className="inline-flex items-center gap-2 self-start rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-rose-700"
        >
          <PlusCircle className="h-4 w-4" />
          New Event
        </Link>
      </div>

      {feedback && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          {feedback}
        </div>
      )}

      {error && <ErrorAlert message={error} onRetry={loadAllEvents} />}

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by code, name, venue, or category..."
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-rose-500"
        />
      </div>

      {loading ? (
        <LoadingSpinner label="Loading events table..." />
      ) : filteredEvents.length === 0 ? (
        <EmptyState
          title="No events found"
          description="Create your first event or clear the search filter."
          action={
            <Link
              to="/admin/events/new"
              className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Create Event
            </Link>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Code</th>
                  <th className="px-5 py-3.5">Event &amp; Venue</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Date &amp; Time</th>
                  <th className="px-5 py-3.5">Price</th>
                  <th className="px-5 py-3.5">Seats</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredEvents.map((ev) => {
                  const avail = getAvailabilityMeta(ev);
                  return (
                    <tr key={ev._id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4 font-mono text-xs font-semibold text-slate-700">
                        {ev.eventCode}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-bold text-slate-900">{ev.name}</p>
                        <p className="text-xs text-slate-500">{ev.venue}</p>
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge tone="slate" className="capitalize">
                          {ev.category}
                        </StatusBadge>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-600">
                        {formatDateTimeFull(ev.dateTime)}
                      </td>
                      <td className="px-5 py-4 font-bold tabular-nums text-slate-900">
                        {formatCurrency(ev.ticketPrice)}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge tone={avail.tone}>
                          {ev.availableSeats} seats
                        </StatusBadge>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSeatError("");
                              setSeatModalEvent(ev);
                            }}
                            title="Add seats"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <Users className="h-3.5 w-3.5 text-emerald-600" />
                            +Seats
                          </button>
                          <Link
                            to={`/admin/events/${ev._id}/edit`}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <Pencil className="h-3.5 w-3.5 text-indigo-600" />
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDelete(ev)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <AddSeatsModal
        event={seatModalEvent}
        onClose={() => setSeatModalEvent(null)}
        onConfirm={handleAddSeats}
        submitting={addingSeats}
        error={seatError}
      />
    </div>
  );
}
