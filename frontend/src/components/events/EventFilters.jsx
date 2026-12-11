import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { EVENT_CATEGORIES } from "../../utils/formatters";

export function EventFilters({ filters, onChange, onReset, onApply }) {
  function handleField(field, value) {
    onChange({ ...filters, [field]: value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (onApply) onApply();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-rose-600" />
          <h2 className="text-sm font-bold text-slate-900">Filter Events</h2>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-rose-600"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Event Name
          </label>
          <input
            type="text"
            value={filters.name || ""}
            onChange={(e) => handleField("name", e.target.value)}
            placeholder="e.g. Symphony"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-rose-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Venue
          </label>
          <input
            type="text"
            value={filters.venue || ""}
            onChange={(e) => handleField("venue", e.target.value)}
            placeholder="e.g. Mumbai"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-rose-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Category
          </label>
          <select
            value={filters.category || "all"}
            onChange={(e) => handleField("category", e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-rose-500"
          >
            {EVENT_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            From Date
          </label>
          <input
            type="date"
            value={filters.startDate || ""}
            onChange={(e) => handleField("startDate", e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-rose-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            To Date
          </label>
          <input
            type="date"
            value={filters.endDate || ""}
            onChange={(e) => handleField("endDate", e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-rose-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Min ($)
            </label>
            <input
              type="number"
              min="0"
              value={filters.minPrice || ""}
              onChange={(e) => handleField("minPrice", e.target.value)}
              placeholder="0"
              className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-sm text-slate-900 outline-none focus:border-rose-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Max ($)
            </label>
            <input
              type="number"
              min="0"
              value={filters.maxPrice || ""}
              onChange={(e) => handleField("maxPrice", e.target.value)}
              placeholder="500"
              className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-sm text-slate-900 outline-none focus:border-rose-500"
            />
          </div>
        </div>
      </div>

      <div className="mt-4 flex justify-end">
        <button
          type="submit"
          className="rounded-xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          Apply Filters
        </button>
      </div>
    </form>
  );
}
