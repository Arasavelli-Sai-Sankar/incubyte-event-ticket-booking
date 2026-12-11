import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  ShieldCheck,
  Ticket,
  Users,
} from "lucide-react";
import { fetchEventById } from "../../api/eventApi";
import { TicketQuantitySelector } from "../../components/bookings/TicketQuantitySelector";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { LoadingSpinner } from "../../components/common/LoadingSpinner";
import { StatusBadge } from "../../components/common/StatusBadge";
import { useAuth } from "../../context/AuthContext";
import {
  formatCurrency,
  formatEventDate,
  formatEventTime,
  getAvailabilityMeta,
  getEventImage,
} from "../../utils/formatters";

export function EventDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [event, setEvent] = useState(null);
  const [tickets, setTickets] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadEvent() {
    try {
      setLoading(true);
      setError("");
      const data = await fetchEventById(id);
      setEvent(data.event);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEvent();
  }, [id]);

  if (loading) {
    return <LoadingSpinner fullPage label="Loading event details..." />;
  }

  if (error || !event) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <ErrorAlert message={error || "Event not found"} onRetry={loadEvent} />
        <Link
          to="/events"
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-rose-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Browse Events
        </Link>
      </div>
    );
  }

  const availability = getAvailabilityMeta(event);
  const totalPrice = Number(event.ticketPrice || 0) * tickets;

  function handleProceedToBook() {
    navigate(`/events/${event._id}/book?tickets=${tickets}`);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/events"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-rose-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Events
      </Link>

      {/* Cover Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-900 shadow-lg">
        <div className="aspect-[21/9] min-h-[260px] w-full">
          <img
            src={getEventImage(event)}
            alt={event.name}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10">
          <div className="flex flex-wrap items-center gap-2.5">
            <StatusBadge tone="rose" className="capitalize">
              {event.category}
            </StatusBadge>
            <StatusBadge tone={availability.tone}>
              {availability.label}
            </StatusBadge>
            <span className="rounded-md bg-white/90 px-2.5 py-0.5 font-mono text-xs font-bold text-slate-900">
              {event.eventCode}
            </span>
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            {event.name}
          </h1>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:grid-cols-3">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Date
                </p>
                <p className="mt-0.5 text-sm font-bold text-slate-900">
                  {formatEventDate(event.dateTime)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Start Time
                </p>
                <p className="mt-0.5 text-sm font-bold text-slate-900">
                  {formatEventTime(event.dateTime)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Seats Left
                </p>
                <p className="mt-0.5 text-sm font-bold tabular-nums text-slate-900">
                  {event.availableSeats}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-slate-900">Venue</h2>
            <p className="mt-2 flex items-center gap-2 text-sm font-medium text-slate-700">
              <MapPin className="h-4 w-4 text-rose-600" />
              {event.venue}
            </p>

            <h2 className="mt-6 text-lg font-bold text-slate-900">
              About This Event
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600 sm:text-base">
              {event.description ||
                "Join us for this upcoming live experience. Tickets include full entry access and instant digital pass confirmation."}
            </p>
          </div>
        </div>

        {/* Sticky Booking Summary Box */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-baseline justify-between border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Ticket Price
                </p>
                <p className="mt-1 text-3xl font-extrabold tabular-nums text-slate-900">
                  {formatCurrency(event.ticketPrice)}
                  <span className="text-sm font-medium text-slate-500">
                    {" "}
                    / seat
                  </span>
                </p>
              </div>
              <StatusBadge tone={availability.tone}>
                {availability.label}
              </StatusBadge>
            </div>

            <div className="mt-5 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Number of Tickets
                  </p>
                  <p className="text-xs text-slate-500">
                    Max {event.availableSeats} available
                  </p>
                </div>
                <TicketQuantitySelector
                  quantity={tickets}
                  onChange={setTickets}
                  maxSeats={event.availableSeats}
                  disabled={availability.disabled}
                />
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <div className="flex items-center justify-between text-sm text-slate-600">
                  <span>
                    {tickets} &times; {formatCurrency(event.ticketPrice)}
                  </span>
                  <span className="font-semibold tabular-nums text-slate-900">
                    {formatCurrency(totalPrice)}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2.5 text-base font-extrabold text-slate-900">
                  <span>Total Amount</span>
                  <span className="tabular-nums text-rose-600">
                    {formatCurrency(totalPrice)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={availability.disabled}
                onClick={handleProceedToBook}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
              >
                <Ticket className="h-4 w-4" />
                {availability.disabled
                  ? event.availableSeats <= 0
                    ? "Sold Out"
                    : "Event Already Started"
                  : isAuthenticated
                  ? "Continue to Book Tickets"
                  : "Sign in to Book Tickets"}
              </button>

              <p className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Seats are reserved atomically upon confirmation
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
