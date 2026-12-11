import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Calendar,
  CheckCircle2,
  MapPin,
  Ticket,
} from "lucide-react";
import { fetchBookingById } from "../../api/bookingApi";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { LoadingSpinner } from "../../components/common/LoadingSpinner";
import { StatusBadge } from "../../components/common/StatusBadge";
import { formatCurrency, formatDateTimeFull } from "../../utils/formatters";

export function BookingConfirmationPage() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadBooking() {
    try {
      setLoading(true);
      setError("");
      const data = await fetchBookingById(id);
      setBooking(data.booking);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBooking();
  }, [id]);

  if (loading) {
    return <LoadingSpinner fullPage label="Loading your digital pass..." />;
  }

  if (error || !booking) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <ErrorAlert
          message={error || "Booking confirmation not found"}
          onRetry={loadBooking}
        />
        <Link
          to="/my-bookings"
          className="mt-5 inline-block text-sm font-semibold text-rose-600"
        >
          Go to My Bookings
        </Link>
      </div>
    );
  }

  const event = booking.event;
  const isConfirmed = booking.status === "confirmed";

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
        <div className="bg-[#0B1120] px-6 py-8 text-center text-white sm:px-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold sm:text-3xl">
            {isConfirmed ? "Booking Confirmed!" : "Booking Cancelled"}
          </h1>
          <p className="mt-1.5 text-sm text-slate-300">
            Reference ID:{" "}
            <span className="font-mono font-semibold text-white">
              {booking._id}
            </span>
          </p>
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-slate-200 pb-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Event
              </p>
              <h2 className="mt-1 text-xl font-bold text-slate-900">
                {event?.name || "Event"}
              </h2>
            </div>
            <StatusBadge tone={isConfirmed ? "emerald" : "rose"}>
              {isConfirmed ? "Confirmed" : "Cancelled"}
            </StatusBadge>
          </div>

          <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Date &amp; Time
              </dt>
              <dd className="mt-1 flex items-center gap-1.5 font-semibold text-slate-800">
                <Calendar className="h-4 w-4 text-rose-600" />
                {event ? formatDateTimeFull(event.dateTime) : "N/A"}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Venue
              </dt>
              <dd className="mt-1 flex items-center gap-1.5 font-semibold text-slate-800">
                <MapPin className="h-4 w-4 text-slate-400" />
                {event?.venue || "N/A"}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Tickets Reserved
              </dt>
              <dd className="mt-1 flex items-center gap-1.5 font-bold tabular-nums text-slate-900">
                <Ticket className="h-4 w-4 text-rose-600" />
                {booking.tickets} {booking.tickets === 1 ? "Pass" : "Passes"}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Total Paid
              </dt>
              <dd className="mt-1 text-lg font-extrabold tabular-nums text-rose-600">
                {formatCurrency(booking.totalPrice)}
              </dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/my-bookings"
              className="flex-1 rounded-xl bg-slate-900 py-3 text-center text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              View My Bookings
            </Link>
            <Link
              to="/events"
              className="flex-1 rounded-xl border border-slate-200 py-3 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Browse More Events
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
