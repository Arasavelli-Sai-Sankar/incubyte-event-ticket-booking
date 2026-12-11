import { Search } from "lucide-react";

export function EventSearchBar({
  value,
  onChange,
  onSubmit,
  placeholder = "Search events, artists, venues, or codes...",
  dark = false,
}) {
  function handleFormSubmit(e) {
    e.preventDefault();
    if (onSubmit) {
      onSubmit(value);
    }
  }

  return (
    <form onSubmit={handleFormSubmit} className="w-full">
      <div
        className={`flex items-center gap-2 rounded-2xl p-1.5 shadow-lg transition ${
          dark
            ? "border border-slate-700/80 bg-slate-900/90 focus-within:border-rose-500"
            : "border border-slate-200 bg-white focus-within:border-rose-500"
        }`}
      >
        <div className="flex flex-1 items-center gap-3 pl-3">
          <Search
            className={`h-5 w-5 shrink-0 ${
              dark ? "text-slate-400" : "text-slate-400"
            }`}
          />
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            aria-label="Search events"
            className={`w-full bg-transparent py-2 text-sm outline-none sm:text-base ${
              dark
                ? "text-white placeholder:text-slate-400"
                : "text-slate-900 placeholder:text-slate-400"
            }`}
          />
        </div>
        <button
          type="submit"
          className="shrink-0 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700"
        >
          Search
        </button>
      </div>
    </form>
  );
}
