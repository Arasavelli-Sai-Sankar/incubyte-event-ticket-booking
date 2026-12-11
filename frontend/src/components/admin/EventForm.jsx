import { useState } from "react";
import { EVENT_CATEGORIES, toDateTimeLocalValue } from "../../utils/formatters";
import { ErrorAlert } from "../common/ErrorAlert";

const CATEGORY_OPTIONS = EVENT_CATEGORIES.filter((c) => c.id !== "all");

export function EventForm({
  initialValues,
  onSubmit,
  submitLabel = "Save Event",
  submitting = false,
  error = "",
}) {
  const [form, setForm] = useState({
    eventCode: initialValues?.eventCode || "",
    name: initialValues?.name || "",
    venue: initialValues?.venue || "",
    category: initialValues?.category || "concert",
    dateTime: initialValues?.dateTime
      ? toDateTimeLocalValue(initialValues.dateTime)
      : "",
    ticketPrice:
      initialValues?.ticketPrice !== undefined
        ? String(initialValues.ticketPrice)
        : "",
    availableSeats:
      initialValues?.availableSeats !== undefined
        ? String(initialValues.availableSeats)
        : "",
    imageUrl: initialValues?.imageUrl || "",
    description: initialValues?.description || "",
  });

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit({
      eventCode: form.eventCode.trim().toUpperCase(),
      name: form.name.trim(),
      venue: form.venue.trim(),
      category: form.category,
      dateTime: new Date(form.dateTime).toISOString(),
      ticketPrice: Number(form.ticketPrice),
      availableSeats: parseInt(form.availableSeats, 10),
      imageUrl: form.imageUrl.trim(),
      description: form.description.trim(),
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
    >
      {error && <ErrorAlert message={error} />}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
            Unique Event Code *
          </label>
          <input
            type="text"
            required
            value={form.eventCode}
            onChange={(e) => updateField("eventCode", e.target.value)}
            placeholder="e.g. CON-2026-09"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 font-mono text-sm uppercase text-slate-900 outline-none focus:border-rose-500"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
            Category *
          </label>
          <select
            value={form.category}
            onChange={(e) => updateField("category", e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-500"
          >
            {CATEGORY_OPTIONS.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
            Event Name *
          </label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => updateField("name", e.target.value)}
            placeholder="e.g. Neon Horizon Live Tour"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-500"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
            Venue *
          </label>
          <input
            type="text"
            required
            value={form.venue}
            onChange={(e) => updateField("venue", e.target.value)}
            placeholder="e.g. Royal Opera House, Mumbai"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-500"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
            Date &amp; Time *
          </label>
          <input
            type="datetime-local"
            required
            value={form.dateTime}
            onChange={(e) => updateField("dateTime", e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-500"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
            Ticket Price (USD) *
          </label>
          <input
            type="number"
            required
            min="0"
            step="0.01"
            value={form.ticketPrice}
            onChange={(e) => updateField("ticketPrice", e.target.value)}
            placeholder="99"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-500"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
            Available Seats *
          </label>
          <input
            type="number"
            required
            min="0"
            step="1"
            value={form.availableSeats}
            onChange={(e) => updateField("availableSeats", e.target.value)}
            placeholder="200"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-500"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
            Cover Image URL (Optional)
          </label>
          <input
            type="url"
            value={form.imageUrl}
            onChange={(e) => updateField("imageUrl", e.target.value)}
            placeholder="https://images.unsplash.com/..."
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-500"
          />
          <p className="mt-1 text-xs text-slate-400">
            Leave blank to use a curated category image automatically.
          </p>
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
            Event Description
          </label>
          <textarea
            rows={4}
            value={form.description}
            onChange={(e) => updateField("description", e.target.value)}
            placeholder="Describe the lineup, highlights, and venue details..."
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-500"
          />
        </div>
      </div>

      <div className="flex justify-end border-t border-slate-100 pt-5">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-rose-600 px-6 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-rose-700 disabled:opacity-60"
        >
          {submitting ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
