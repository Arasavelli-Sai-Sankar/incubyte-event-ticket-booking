import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { searchEvents } from "../../api/eventApi";
import { EmptyState } from "../../components/common/EmptyState";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { LoadingSpinner } from "../../components/common/LoadingSpinner";
import { EventCard } from "../../components/events/EventCard";
import { EventFilters } from "../../components/events/EventFilters";
import { EventSearchBar } from "../../components/events/EventSearchBar";

const DEFAULT_FILTERS = {
  q: "",
  name: "",
  venue: "",
  category: "all",
  startDate: "",
  endDate: "",
  minPrice: "",
  maxPrice: "",
};

export function SearchEventsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState(() => ({
    ...DEFAULT_FILTERS,
    q: searchParams.get("q") || "",
    name: searchParams.get("name") || "",
    venue: searchParams.get("venue") || "",
    category: searchParams.get("category") || "all",
    startDate: searchParams.get("startDate") || "",
    endDate: searchParams.get("endDate") || "",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
  }));

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const runSearch = useCallback(async (activeFilters) => {
    try {
      setLoading(true);
      setError("");
      const data = await searchEvents(activeFilters);
      setEvents(data.events || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    runSearch(filters);
  }, []); // Run initial search from URL query params on mount

  function syncUrlAndSearch(nextFilters) {
    const params = {};
    for (const [k, v] of Object.entries(nextFilters)) {
      if (v && !(k === "category" && v === "all")) {
        params[k] = v;
      }
    }
    setSearchParams(params);
    runSearch(nextFilters);
  }

  function handleReset() {
    setFilters(DEFAULT_FILTERS);
    setSearchParams({});
    runSearch(DEFAULT_FILTERS);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-7">
        <p className="text-xs font-bold uppercase tracking-wider text-rose-600">
          Advanced Discovery
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
          Search &amp; Filter Events
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Narrow down upcoming events by keyword, venue, category, date range,
          or ticket price.
        </p>
      </div>

      <div className="space-y-5">
        <EventSearchBar
          value={filters.q}
          onChange={(q) => setFilters((prev) => ({ ...prev, q }))}
          onSubmit={() => syncUrlAndSearch(filters)}
          placeholder="Search across event name, venue, category, or event code..."
        />

        <EventFilters
          filters={filters}
          onChange={setFilters}
          onReset={handleReset}
          onApply={() => syncUrlAndSearch(filters)}
        />
      </div>

      {error && (
        <div className="mt-6">
          <ErrorAlert
            message={error}
            onRetry={() => runSearch(filters)}
          />
        </div>
      )}

      <div className="mt-8">
        {loading ? (
          <LoadingSpinner label="Searching events..." />
        ) : events.length === 0 ? (
          <EmptyState
            title="No matching events found"
            description="Try widening your date or price range, or clearing some filter fields."
            action={
              <button
                type="button"
                onClick={handleReset}
                className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
              >
                Clear All Filters
              </button>
            }
          />
        ) : (
          <>
            <p className="mb-4 text-sm font-medium text-slate-500">
              Found {events.length} matching{" "}
              {events.length === 1 ? "event" : "events"}
            </p>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => (
                <EventCard key={event._id} event={event} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
