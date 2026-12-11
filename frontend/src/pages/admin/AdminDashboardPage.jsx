import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Calendar,
  DollarSign,
  PlusCircle,
  Ticket,
  Users,
} from "lucide-react";
import { fetchAdminStats } from "../../api/bookingApi";
import { fetchEvents } from "../../api/eventApi";
import { StatsCard } from "../../components/admin/StatsCard";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { LoadingSpinner } from "../../components/common/LoadingSpinner";
import { StatusBadge } from "../../components/common/StatusBadge";
import {
  formatCurrency,
  formatDateTimeFull,
  getAvailabilityMeta,
} from "../../utils/formatters";

export function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAdminData() {
    try {
      setLoading(true);
      setError("");
      const [statsRes, eventsRes] = await Promise.all([
        fetchAdminStats(),
        fetchEvents({ includePast: "true" }),
      ]);
      setStats(statsRes.stats);
      setEvents(eventsRes.events || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAdminData();
  }, []);

  if (loading) {
    return <LoadingSpinner fullPage label="Loading admin analytics..." />;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-rose-600">
            Operations Overview
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Real-time inventory, bookings, and revenue metrics across all
            events.
          </p>
        </div>

        <Link
          to="/admin/events/new"
          className="inline-flex items-center gap-2 self-start rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-rose-700"
        >
          <PlusCircle className="h-4 w-4" />
          Create Event
        </Link>
      </div>

      {error && <ErrorAlert message={error} onRetry={loadAdminData} />}

      {stats && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatsCard
            title="Total Events"
            value={stats.totalEvents}
            subtitle={`${stats.upcomingEvents} upcoming scheduled`}
            icon={Calendar}
            accent="indigo"
          />
          <StatsCard
            title="Total Bookings"
            value={stats.totalBookings}
            subtitle={`${stats.confirmedBookings} confirmed, ${stats.cancelledBookings} cancelled`}
            icon={Ticket}
            accent="rose"
          />
          <StatsCard
            title="Seats Available"
            value={stats.totalSeatsAvailable}
            subtitle={`${stats.totalTicketsSold} tickets sold`}
            icon={Users}
            accent="amber"
          />
          <StatsCard
            title="Gross Revenue"
            value={formatCurrency(stats.totalRevenue)}
            subtitle="From active confirmed bookings"
            icon={DollarSign}
            accent="emerald"
          />
        </div>
      )}

      {/* Event Inventory Snapshot */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-base font-bold text-slate-900">
            Recent Events &amp; Seat Inventory
          </h2>
          <Link
            to="/admin/events"
            className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"
          >
            Manage all events
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3">Code</th>
                <th className="px-6 py-3">Event</th>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Price</th>
                <th className="px-6 py-3">Availability</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {events.slice(0, 6).map((ev) => {
                const avail = getAvailabilityMeta(ev);
                return (
                  <tr key={ev._id} className="hover:bg-slate-50/60">
                    <td className="px-6 py-3.5 font-mono text-xs font-semibold text-slate-700">
                      {ev.eventCode}
                    </td>
                    <td className="px-6 py-3.5">
                      <p className="font-semibold text-slate-900">{ev.name}</p>
                      <p className="text-xs text-slate-500">{ev.venue}</p>
                    </td>
                    <td className="px-6 py-3.5 text-xs text-slate-600">
                      {formatDateTimeFull(ev.dateTime)}
                    </td>
                    <td className="px-6 py-3.5 font-semibold tabular-nums text-slate-900">
                      {formatCurrency(ev.ticketPrice)}
                    </td>
                    <td className="px-6 py-3.5">
                      <StatusBadge tone={avail.tone}>{avail.label}</StatusBadge>
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <Link
                        to={`/admin/events/${ev._id}/edit`}
                        className="text-xs font-semibold text-rose-600 hover:text-rose-700"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
