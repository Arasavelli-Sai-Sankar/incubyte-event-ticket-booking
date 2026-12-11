import { Link, useNavigate } from "react-router-dom";
import { Calendar, Clock, MapPin, Ticket } from "lucide-react";
import {
  formatCurrency,
  formatEventDate,
  formatEventTime,
  getAvailabilityMeta,
  getEventImage,
} from "../../utils/formatters";
import { StatusBadge } from "../common/StatusBadge";

export function EventCard({ event }) {
  const navigate = useNavigate();
  const availability = getAvailabilityMeta(event);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
      <Link
        to={`/events/${event._id}`}
        className="relative block aspect-[16/10] overflow-hidden bg-slate-900"
      >
        <img
          src={getEventImage(event)}
          alt={event.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent" />
        <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
          <StatusBadge tone="dark" className="capitalize">
            {event.category}
          </StatusBadge>
          <span className="rounded-md bg-white/90 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-800 backdrop-blur-xs">
            {event.eventCode}
          </span>
        </div>
        <div className="absolute bottom-3 left-3">
          <StatusBadge tone={availability.tone}>{availability.label}</StatusBadge>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-rose-600" />
            {formatEventDate(event.dateTime)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            {formatEventTime(event.dateTime)}
          </span>
        </div>

        <Link to={`/events/${event._id}`} className="mt-2.5 block">
          <h3 className="line-clamp-2 text-lg font-bold leading-snug text-slate-900 transition group-hover:text-rose-600">
            {event.name}
          </h3>
        </Link>

        <p className="mt-2 flex items-start gap-1.5 text-sm text-slate-600">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
          <span className="line-clamp-1">{event.venue}</span>
        </p>

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                From
              </p>
              <p className="text-xl font-extrabold tabular-nums text-slate-900">
                {formatCurrency(event.ticketPrice)}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Link
                to={`/events/${event._id}`}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Details
              </Link>
              <button
                type="button"
                disabled={availability.disabled}
                onClick={() => navigate(`/events/${event._id}/book`)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
              >
                <Ticket className="h-3.5 w-3.5" />
                {availability.disabled
                  ? event.availableSeats <= 0
                    ? "Sold Out"
                    : "Ended"
                  : "Book"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
