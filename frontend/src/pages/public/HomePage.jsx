import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Calendar,
  Flame,
  MapPin,
  ShieldCheck,
  Sparkles,
  Ticket,
  Zap,
} from "lucide-react";
import { fetchEvents } from "../../api/eventApi";
import { CategoryChips } from "../../components/events/CategoryChips";
import { EventCard } from "../../components/events/EventCard";
import { EventSearchBar } from "../../components/events/EventSearchBar";
import { EmptyState } from "../../components/common/EmptyState";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { LoadingSpinner } from "../../components/common/LoadingSpinner";
import { StatusBadge } from "../../components/common/StatusBadge";
import {
  formatCurrency,
  formatEventDate,
  formatEventTime,
  getAvailabilityMeta,
  getEventImage,
} from "../../utils/formatters";

export function HomePage() {
  const [events, setEvents] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function loadUpcoming() {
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
    loadUpcoming();
  }, []);

  function handleSearchSubmit(query) {
    const trimmed = query.trim();
    navigate(
      trimmed
        ? `/events/search?q=${encodeURIComponent(trimmed)}`
        : "/events/search"
    );
  }

  function handleCategorySelect(catId) {
    setSelectedCategory(catId);
  }

  const featuredEvent =
    events.find((ev) => ev.availableSeats > 0) || events[0] || null;

  const filteredUpcoming =
    selectedCategory === "all"
      ? events
      : events.filter((ev) => ev.category === selectedCategory);

  const trendingEvents = filteredUpcoming.slice(0, 6);
  const recommendedEvents = [...events]
    .filter((ev) => ev.availableSeats > 0)
    .sort((a, b) => a.availableSeats - b.availableSeats)
    .slice(0, 3);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#0B1120] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-rose-600/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-12 h-80 w-80 rounded-full bg-indigo-600/15 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/80 px-3.5 py-1.5 text-xs font-semibold text-rose-300">
              <Sparkles className="h-3.5 w-3.5 text-rose-400" />
              Live Concerts, Summits, Sports &amp; Theatre
            </span>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Book unforgettable live experiences in seconds.
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Discover curated upcoming events near you with transparent pricing,
              real-time seat counts, and instant digital booking passes.
            </p>

            <div className="mx-auto mt-8 max-w-2xl">
              <EventSearchBar
                dark
                value={searchQuery}
                onChange={setSearchQuery}
                onSubmit={handleSearchSubmit}
              />
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-slate-400 sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <Zap className="h-4 w-4 text-rose-400" />
                Instant atomic seat confirmation
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                Free pre-event seat cancellation
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Ticket className="h-4 w-4 text-amber-400" />
                Zero hidden booking fees
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 lg:px-8">
        {error && <ErrorAlert message={error} onRetry={loadUpcoming} />}

        {/* Featured Event Banner */}
        {!loading && featuredEvent && (
          <section aria-label="Featured event">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-900 text-white shadow-lg">
              <div className="grid lg:grid-cols-12">
                <div className="relative min-h-[260px] lg:col-span-7">
                  <img
                    src={getEventImage(featuredEvent)}
                    alt={featuredEvent.name}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-slate-950/20 lg:to-slate-900" />
                </div>

                <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-5">
                  <div className="flex items-center gap-2">
                    <StatusBadge tone="rose">Featured Spotlight</StatusBadge>
                    <StatusBadge tone="dark" className="capitalize">
                      {featuredEvent.category}
                    </StatusBadge>
                  </div>

                  <h2 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">
                    {featuredEvent.name}
                  </h2>

                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-300">
                    {featuredEvent.description ||
                      "Reserve your seats early before availability runs out."}
                  </p>

                  <div className="mt-5 space-y-2 text-sm text-slate-300">
                    <p className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-rose-400" />
                      {formatEventDate(featuredEvent.dateTime)} at{" "}
                      {formatEventTime(featuredEvent.dateTime)}
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-rose-400" />
                      {featuredEvent.venue}
                    </p>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-5">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-slate-400">
                        Tickets from
                      </p>
                      <p className="text-2xl font-extrabold tabular-nums">
                        {formatCurrency(featuredEvent.ticketPrice)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Link
                        to={`/events/${featuredEvent._id}`}
                        className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
                      >
                        View Details
                      </Link>
                      <button
                        type="button"
                        disabled={getAvailabilityMeta(featuredEvent).disabled}
                        onClick={() =>
                          navigate(`/events/${featuredEvent._id}/book`)
                        }
                        className="rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:bg-slate-700"
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Popular Categories & Upcoming / Trending Events */}
        <section>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-rose-600">
                Explore by Category
              </p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Trending &amp; Upcoming Events
              </h2>
            </div>
            <Link
              to="/events"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-600 hover:text-rose-700"
            >
              Browse all upcoming
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6">
            <CategoryChips
              selected={selectedCategory}
              onSelect={handleCategorySelect}
            />
          </div>

          <div className="mt-8">
            {loading ? (
              <LoadingSpinner label="Loading upcoming events..." />
            ) : trendingEvents.length === 0 ? (
              <EmptyState
                title="No events match this category yet"
                description="Try selecting another category or check back soon for newly announced dates."
                action={
                  <button
                    type="button"
                    onClick={() => setSelectedCategory("all")}
                    className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
                  >
                    Show All Categories
                  </button>
                }
              />
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {trendingEvents.map((event) => (
                  <EventCard key={event._id} event={event} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Recommended / High-Demand Events */}
        {!loading && recommendedEvents.length > 0 && (
          <section>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-600">
                  <Flame className="h-4 w-4" />
                  Recommended For You
                </p>
                <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  Selling Fast — Grab Remaining Seats
                </h2>
              </div>
              <Link
                to="/events/search"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-rose-600"
              >
                Advanced filters
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recommendedEvents.map((event) => (
                <EventCard key={event._id} event={event} />
              ))}
            </div>
          </section>
        )}

        {/* Bottom CTA */}
        <section className="rounded-3xl bg-[#0B1120] px-6 py-12 text-center text-white sm:px-12">
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Ready for your next live experience?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300 sm:text-base">
            Filter events by venue, date range, or ticket budget—or create an
            account to manage your bookings in one place.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to="/events/search"
              className="rounded-xl bg-rose-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-rose-700"
            >
              Search &amp; Filter Events
            </Link>
            <Link
              to="/register"
              className="rounded-xl border border-slate-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Create Free Account
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
