import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { fetchEventById, updateEvent } from "../../api/eventApi";
import { EventForm } from "../../components/admin/EventForm";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { LoadingSpinner } from "../../components/common/LoadingSpinner";

export function EditEventPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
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

  async function handleUpdate(payload) {
    try {
      setSubmitting(true);
      setError("");
      await updateEvent(id, payload);
      navigate("/admin/events");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <LoadingSpinner fullPage label="Loading event details..." />;
  }

  if (!event) {
    return (
      <div className="mx-auto max-w-3xl py-8">
        <ErrorAlert message={error || "Event not found"} onRetry={loadEvent} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          to="/admin/events"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-rose-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Event Management
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Edit Event
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Update schedule, venue, pricing, or details for{" "}
          <span className="font-mono font-semibold text-slate-800">
            {event.eventCode}
          </span>
          .
        </p>
      </div>

      <EventForm
        initialValues={event}
        onSubmit={handleUpdate}
        submitLabel="Save Changes"
        submitting={submitting}
        error={error}
      />
    </div>
  );
}
