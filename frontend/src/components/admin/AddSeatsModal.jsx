import { useState } from "react";
import { PlusCircle, X } from "lucide-react";
import { ErrorAlert } from "../common/ErrorAlert";

export function AddSeatsModal({ event, onClose, onConfirm, submitting, error }) {
  const [seats, setSeats] = useState(25);

  if (!event) return null;

  function handleSubmit(e) {
    e.preventDefault();
    onConfirm(event._id, parseInt(seats, 10));
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Add Event Seats
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {event.name} ({event.eventCode}) &bull; Current:{" "}
              <span className="font-semibold text-slate-800">
                {event.availableSeats}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4">
            <ErrorAlert message={error} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Additional Seats to Add
            </label>
            <input
              type="number"
              min="1"
              step="1"
              required
              value={seats}
              onChange={(e) => setSeats(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold tabular-nums text-slate-900 outline-none focus:border-rose-500"
            />
            <div className="mt-2.5 flex flex-wrap gap-2">
              {[10, 25, 50, 100].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setSeats(preset)}
                  className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  +{preset}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              {submitting ? "Updating..." : "Add Seats"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
