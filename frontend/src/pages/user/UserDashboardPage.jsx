import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarCheck2, Compass, Ticket, Wallet } from "lucide-react";
import { fetchMyBookings } from "../../api/bookingApi";
import { fetchEvents } from "../../api/eventApi";
import { BookingCard } from "../../components/bookings/BookingCard";
import { EmptyState } from "../../components/common/EmptyState";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { LoadingSpinner } from "../../components/common/LoadingSpinner";
import { EventCard } from "../../components/events/EventCard";
import { useAuth } from "../../context/AuthContext";
import { formatCurrency, isEventPast } from "../../utils/formatters";

export function UserDashboardPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    try {
      setLoading(true);
      setError("");
      const [bookingsRes, eventsRes] = await Promise.all([
        fetchMyBookings(),
        fetchEvents(),
      ]);
      setBookings(bookingsRes.bookings || []);
      setEvents(eventsRes.events || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) {
    return <LoadingSpinner fullPage label="Loading your dashboard..." />;
  }

  const confirmedBookings = bookings.filter((b) => b.status === "confirmed");
  const upcomingBookings = confirmedBookings.filter(
    (b) => b.event && !isEventPast(b.event.dateTime)
  );
  const totalTickets = confirmedBookings.reduce(
    (sum, b) => sum + (b.tickets || 0),
    0
  );
  const totalSpent = confirmedBookings.reduce(
    (sum, b) => sum + (b.totalPrice || 0),
    0
  );

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      {/* Welcome Banner */}
      <div className="flex flex-col justify-between gap-6 rounded-3xl bg-[#0B1120] p-7 text-white sm:flex-row sm:items-center sm:p-9">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-rose-400">
            Member Dashboard
          </p>
          <h1 className="mt-1.5 text-2xl font-extrabold sm:text-3xl">
            Welcome back, {user?.name}
          </h1>
          <p className="mt-1.5 text-sm text-slate-300">
            Track your upcoming passes, recent activity, and discover new live
            events.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/my-bookings"
            className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Manage Bookings
          </Link>
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700"
          >
            <Compass className="h-4 w-4" />
            Discover Events
          </Link>
        </div>
      </div>

      {error && <ErrorAlert message={error} onRetry={loadDashboard} />}

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Upcoming Passes
            </span>
            <CalendarCheck2 className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold tabular-nums text-slate-900">
            {upcomingBookings.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Active reservations scheduled ahead
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Confirmed Tickets
            </span>
            <Ticket className="h-5 w-5 text-rose-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold tabular-nums text-slate-900">
            {totalTickets}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Across {confirmedBookings.length} confirmed orders
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total Spent
            </span>
            <Wallet className="h-5 w-5 text-indigo-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold tabular-nums text-slate-900">
            {formatCurrency(totalSpent)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Excludes cancelled reservations
          </p>
        </div>
      </div>

      {/* Upcoming & Recent Bookings */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-slate-900">
            Recent &amp; Upcoming Bookings
          </h2>
          <Link
            to="/my-bookings"
            className="inline-flex items-center gap-1 text-sm font-semibold text-rose-600 hover:text-rose-700"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {bookings.length === 0 ? (
          <EmptyState
            title="You haven't booked any tickets yet"
            description="Browse upcoming concerts, conferences, sports, and theatre shows to book your first pass."
            action={
              <Link
                to="/events"
                className="rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white"
              >
                Browse Events
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {bookings.slice(0, 3).map((booking) => (
              <BookingCard key={booking._id} booking={booking} />
            ))}
          </div>
        )}
      </section>

      {/* Quick Event Discovery */}
      {events.length > 0 && (
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-slate-900">
              Quick Event Discovery
            </h2>
            <Link
              to="/events"
              className="inline-flex items-center gap-1 text-sm font-semibold text-rose-600 hover:text-rose-700"
            >
              See all
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.slice(0, 3).map((ev) => (
              <EventCard key={ev._id} event={ev} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
