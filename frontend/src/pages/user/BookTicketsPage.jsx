import { useEffect, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { bookTickets } from "../../api/bookingApi";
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

export function BookTicketsPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const initialTickets = Math.max(
    1,
    parseInt(searchParams.get("tickets") || "1", 10) || 1
  );

  const [event, setEvent] = useState(null);
  const [tickets, setTickets] = useState(initialTickets);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function loadEvent() {
    try {
      setLoading(true);
      setError("");
      const data = await fetchEventById(id);
      setEvent(data.event);
      if (data.event?.availableSeats > 0) {
        setTickets((prev) => Math.min(prev, data.event.availableSeats));
      }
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
    return <LoadingSpinner fullPage label="Preparing checkout..." />;
  }

  if (!event) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <ErrorAlert message={error || "Event not found"} onRetry={loadEvent} />
      </div>
    );
  }

  const availability = getAvailabilityMeta(event);
  const totalPrice = Number(event.ticketPrice || 0) * tickets;

  async function handleConfirmBooking(e) {
    e.preventDefault();
    try {
      setSubmitting(true);
      setError("");
      const res = await bookTickets(event._id, tickets);
      navigate(`/bookings/${res.booking._id}/confirmation`, { replace: true });
    } catch (err) {
      setError(err.message);
      // Refresh event seat count in case seats changed concurrently
      loadEvent();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to={`/events/${event._id}`}
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-rose-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Event Details
      </Link>

      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
        Complete Your Booking
      </h1>
      <p className="mt-1.5 text-sm text-slate-600">
        Review your ticket selection and confirm your reservation.
      </p>

      {error && (
        <div className="mt-5">
          <ErrorAlert message={error} />
        </div>
      )}

      <form
        onSubmit={handleConfirmBooking}
        className="mt-8 grid gap-8 lg:grid-cols-12"
      >
        <div className="space-y-6 lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <div className="flex flex-col sm:flex-row">
              <img
                src={getEventImage(event)}
                alt={event.name}
                className="h-44 w-full object-cover sm:h-auto sm:w-48"
              />
              <div className="flex-1 p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge tone="indigo" className="capitalize">
                    {event.category}
                  </StatusBadge>
                  <StatusBadge tone={availability.tone}>
                    {availability.label}
                  </StatusBadge>
                </div>
                <h2 className="mt-2.5 text-xl font-bold text-slate-900">
                  {event.name}
                </h2>
                <div className="mt-3 space-y-1.5 text-sm text-slate-600">
                  <p className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-rose-600" />
                    {formatEventDate(event.dateTime)} at{" "}
                    {formatEventTime(event.dateTime)}
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    {event.venue}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h3 className="text-base font-bold text-slate-900">
              Select Ticket Quantity
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Booking as <span className="font-semibold text-slate-800">{user?.name}</span> ({user?.email})
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-slate-50 p-4">
              <div>
                <p className="text-sm font-bold text-slate-900">
                  General Admission
                </p>
                <p className="text-xs text-slate-500">
                  {formatCurrency(event.ticketPrice)} per ticket &bull;{" "}
                  {event.availableSeats} seats available
                </p>
              </div>
              <TicketQuantitySelector
                quantity={tickets}
                onChange={setTickets}
                maxSeats={event.availableSeats}
                disabled={availability.disabled || submitting}
              />
            </div>
          </div>
        </div>

        <aside className="lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900">Order Summary</h3>
            <div className="mt-4 space-y-3 border-b border-slate-100 pb-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Event Code</span>
                <span className="font-mono font-semibold text-slate-900">
                  {event.eventCode}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Tickets</span>
                <span className="font-semibold tabular-nums text-slate-900">
                  {tickets}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Price per ticket</span>
                <span className="font-semibold tabular-nums text-slate-900">
                  {formatCurrency(event.ticketPrice)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Service fee</span>
                <span className="font-semibold text-emerald-600">Free</span>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between text-lg font-extrabold text-slate-900">
              <span>Total</span>
              <span className="tabular-nums text-rose-600">
                {formatCurrency(totalPrice)}
              </span>
            </div>

            <button
              type="submit"
              disabled={availability.disabled || submitting}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
            >
              {submitting ? (
                "Confirming Reservation..."
              ) : availability.disabled ? (
                "Booking Unavailable"
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Confirm &amp; Reserve {tickets}{" "}
                  {tickets === 1 ? "Ticket" : "Tickets"}
                </>
              )}
            </button>

            <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Cancellable anytime before the event starts
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
