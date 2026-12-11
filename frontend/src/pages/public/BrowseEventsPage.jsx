import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { SlidersHorizontal } from "lucide-react";
import { fetchEvents } from "../../api/eventApi";
import { EmptyState } from "../../components/common/EmptyState";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { LoadingSpinner } from "../../components/common/LoadingSpinner";
import { CategoryChips } from "../../components/events/CategoryChips";
import { EventCard } from "../../components/events/EventCard";
import { EventSearchBar } from "../../components/events/EventSearchBar";

export function BrowseEventsPage() {
  const [events, setEvents] = useState([]);
  const [category, setCategory] = useState("all");
  const [quickQuery, setQuickQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadEvents() {
    try {
      setLoading(true);
      setError("");
      const data = await fetchEvents();
      setEvents(data.events || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEvents();
  }, []);

  const visibleEvents = events.filter((event) => {
    const matchesCategory =
      category === "all" || event.category === category;
    const q = quickQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      event.name.toLowerCase().includes(q) ||
      event.venue.toLowerCase().includes(q) ||
      event.eventCode.toLowerCase().includes(q);
    return matchesCategory && matchesQuery;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-7 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-rose-600">
            Upcoming Schedule
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
            Browse Upcoming Events
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Explore all upcoming concerts, conferences, sports clashes, and
            stage shows.
          </p>
        </div>

        <Link
          to="/events/search"
          className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
        >
          <SlidersHorizontal className="h-4 w-4 text-rose-600" />
          Date &amp; Price Filters
        </Link>
      </div>

      <div className="mt-6 space-y-5">
        <EventSearchBar
          value={quickQuery}
          onChange={setQuickQuery}
          onSubmit={(val) => setQuickQuery(val)}
          placeholder="Quick filter by event name, venue, or event code..."
        />
        <CategoryChips selected={category} onSelect={setCategory} />
      </div>

      {error && (
        <div className="mt-6">
          <ErrorAlert message={error} onRetry={loadEvents} />
        </div>
      )}

      <div className="mt-8">
        {loading ? (
          <LoadingSpinner label="Loading upcoming events..." />
        ) : visibleEvents.length === 0 ? (
          <EmptyState
            title="No upcoming events found"
            description="No events match your quick filter right now. Try clearing your search or category selection."
            action={
              <button
                type="button"
                onClick={() => {
                  setCategory("all");
                  setQuickQuery("");
                }}
                className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
              >
                Reset Filters
              </button>
            }
          />
        ) : (
          <>
            <p className="mb-4 text-sm font-medium text-slate-500">
              Showing {visibleEvents.length} upcoming{" "}
              {visibleEvents.length === 1 ? "event" : "events"}
            </p>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visibleEvents.map((event) => (
                <EventCard key={event._id} event={event} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
