const FALLBACK_IMAGES = {
  concert:
    "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1200&q=80",
  conference:
    "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80",
  sports:
    "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=1200&q=80",
  theatre:
    "https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1200&q=80",
  default:
    "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80",
};

export const EVENT_CATEGORIES = [
  { id: "all", label: "All Events" },
  { id: "concert", label: "Concerts" },
  { id: "conference", label: "Conferences" },
  { id: "sports", label: "Sports" },
  { id: "theatre", label: "Theatre" },
];

export function formatCurrency(amount) {
  const value = Number(amount || 0);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatEventDate(dateInput) {
  if (!dateInput) return "TBA";
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(dateInput));
}

export function formatEventTime(dateInput) {
  if (!dateInput) return "";
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(dateInput));
}

export function formatDateTimeFull(dateInput) {
  if (!dateInput) return "TBA";
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(dateInput));
}

export function toDateTimeLocalValue(dateInput) {
  if (!dateInput) return "";
  const d = new Date(dateInput);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function isEventPast(dateInput) {
  if (!dateInput) return false;
  return new Date(dateInput).getTime() <= Date.now();
}

export function getEventImage(event) {
  if (event?.imageUrl && event.imageUrl.trim()) {
    return event.imageUrl;
  }
  const key = event?.category?.toLowerCase();
  return FALLBACK_IMAGES[key] || FALLBACK_IMAGES.default;
}

export function getAvailabilityMeta(event) {
  if (!event) {
    return { label: "Unavailable", tone: "slate", disabled: true };
  }
  if (isEventPast(event.dateTime)) {
    return { label: "Event Ended", tone: "slate", disabled: true };
  }
  if (event.availableSeats <= 0) {
    return { label: "Sold Out", tone: "rose", disabled: true };
  }
  if (event.availableSeats <= 15) {
    return {
      label: `Only ${event.availableSeats} left`,
      tone: "amber",
      disabled: false,
    };
  }
  return {
    label: `${event.availableSeats} seats available`,
    tone: "emerald",
    disabled: false,
  };
}
