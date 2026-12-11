import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { createEvent } from "../../api/eventApi";
import { EventForm } from "../../components/admin/EventForm";

export function CreateEventPage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleCreate(payload) {
    try {
      setSubmitting(true);
      setError("");
      await createEvent(payload);
      navigate("/admin/events");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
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
          Create New Event
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Publish a new live event with a unique event code, pricing, and seat
          capacity.
        </p>
      </div>

      <EventForm
        onSubmit={handleCreate}
        submitLabel="Publish Event"
        submitting={submitting}
        error={error}
      />
    </div>
  );
}
