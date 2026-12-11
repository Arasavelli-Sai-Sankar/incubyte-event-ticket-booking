import { Link } from "react-router-dom";
import { Calendar, MapPin, Ticket, XCircle } from "lucide-react";
import {
  formatCurrency,
  formatDateTimeFull,
  isEventPast,
} from "../../utils/formatters";
import { StatusBadge } from "../common/StatusBadge";

export function BookingCard({ booking, onCancel, cancellingId }) {
  const event = booking.event;
  const eventStarted = event ? isEventPast(event.dateTime) : true;
  const isConfirmed = booking.status === "confirmed";
  const canCancel = isConfirmed && !eventStarted;
  const isCancelling = cancellingId === booking._id;

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <StatusBadge tone={isConfirmed ? "emerald" : "rose"}>
              {isConfirmed ? "Confirmed" : "Cancelled"}
            </StatusBadge>
            {event?.eventCode && (
              <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                {event.eventCode}
              </span>
            )}
            <span className="text-xs text-slate-400">
              Booked {formatDateTimeFull(booking.bookingDate)}
            </span>
          </div>

          <h3 className="text-lg font-bold text-slate-900">
            {event ? (
              <Link
                to={`/events/${event._id}`}
                className="transition hover:text-rose-600"
              >
                {event.name}
              </Link>
            ) : (
              "Event Unavailable"
            )}
          </h3>

          {event && (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-rose-600" />
                {formatDateTimeFull(event.dateTime)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-slate-400" />
                {event.venue}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-row items-center justify-between gap-4 border-t border-slate-100 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
          <div className="sm:text-right">
            <p className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
              <Ticket className="h-3.5 w-3.5 text-slate-400" />
              {booking.tickets} {booking.tickets === 1 ? "ticket" : "tickets"}
            </p>
            <p className="mt-0.5 text-xl font-extrabold tabular-nums text-slate-900">
              {formatCurrency(booking.totalPrice)}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {isConfirmed && (
              <Link
                to={`/bookings/${booking._id}/confirmation`}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Pass
              </Link>
            )}
            {canCancel && onCancel && (
              <button
                type="button"
                disabled={isCancelling}
                onClick={() => onCancel(booking._id)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
              >
                <XCircle className="h-3.5 w-3.5" />
                {isCancelling ? "Cancelling..." : "Cancel"}
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
