import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Ticket } from "lucide-react";
import { cancelBooking, fetchMyBookings } from "../../api/bookingApi";
import { BookingCard } from "../../components/bookings/BookingCard";
import { EmptyState } from "../../components/common/EmptyState";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { LoadingSpinner } from "../../components/common/LoadingSpinner";

export function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  async function loadBookings() {
    try {
      setLoading(true);
      setError("");
      const data = await fetchMyBookings();
      setBookings(data.bookings || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
  }, []);

  async function handleCancel(bookingId) {
    if (
      !window.confirm(
        "Are you sure you want to cancel this booking? Your seats will be released immediately."
      )
    ) {
      return;
    }

    try {
      setCancellingId(bookingId);
      setError("");
      setSuccessMsg("");
      const res = await cancelBooking(bookingId);
      setBookings((prev) =>
        prev.map((item) => (item._id === bookingId ? res.booking : item))
      );
      setSuccessMsg(
        "Booking cancelled and seats restored to event availability."
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setCancellingId(null);
    }
  }

  const filteredBookings =
    filter === "all"
      ? bookings
      : bookings.filter((b) => b.status === filter);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-rose-600">
            Booking History
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
            My Bookings
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            View your reservations, digital passes, and cancel eligible tickets
            before the event begins.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
          {["all", "confirmed", "cancelled"].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                filter === tab
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {successMsg && (
        <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          {successMsg}
        </div>
      )}

      {error && (
        <div className="mt-6">
          <ErrorAlert message={error} onRetry={loadBookings} />
        </div>
      )}

      <div className="mt-8">
        {loading ? (
          <LoadingSpinner label="Loading your bookings..." />
        ) : filteredBookings.length === 0 ? (
          <EmptyState
            icon={Ticket}
            title={
              filter === "all"
                ? "No bookings found"
                : `No ${filter} bookings`
            }
            description="Once you reserve tickets for an event, your full booking history will appear here."
            action={
              <Link
                to="/events"
                className="rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white"
              >
                Explore Upcoming Events
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((booking) => (
              <BookingCard
                key={booking._id}
                booking={booking}
                onCancel={handleCancel}
                cancellingId={cancellingId}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
