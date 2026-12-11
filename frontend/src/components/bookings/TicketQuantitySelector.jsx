import { Minus, Plus } from "lucide-react";

export function TicketQuantitySelector({
  quantity,
  onChange,
  maxSeats,
  disabled = false,
}) {
  const maxAllowed = Math.max(1, maxSeats || 1);

  function decrement() {
    if (quantity > 1) {
      onChange(quantity - 1);
    }
  }

  function increment() {
    if (quantity < maxAllowed) {
      onChange(quantity + 1);
    }
  }

  return (
    <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1">
      <button
        type="button"
        onClick={decrement}
        disabled={disabled || quantity <= 1}
        aria-label="Decrease ticket quantity"
        className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Minus className="h-4 w-4" />
      </button>
      <input
        type="number"
        min={1}
        max={maxAllowed}
        value={quantity}
        disabled={disabled}
        onChange={(e) => {
          const parsed = parseInt(e.target.value, 10);
          if (Number.isNaN(parsed)) {
            onChange(1);
          } else {
            onChange(Math.min(Math.max(1, parsed), maxAllowed));
          }
        }}
        aria-label="Number of tickets"
        className="w-14 bg-transparent text-center text-base font-bold tabular-nums text-slate-900 outline-none"
      />
      <button
        type="button"
        onClick={increment}
        disabled={disabled || quantity >= maxAllowed}
        aria-label="Increase ticket quantity"
        className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}
