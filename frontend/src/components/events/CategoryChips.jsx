import {
  Clapperboard,
  Compass,
  Mic2,
  Music,
  Trophy,
} from "lucide-react";
import { EVENT_CATEGORIES } from "../../utils/formatters";

const CATEGORY_ICONS = {
  all: Compass,
  concert: Music,
  conference: Mic2,
  sports: Trophy,
  theatre: Clapperboard,
};

export function CategoryChips({ selected = "all", onSelect }) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {EVENT_CATEGORIES.map((category) => {
        const Icon = CATEGORY_ICONS[category.id] || Compass;
        const active = selected === category.id;

        return (
          <button
            key={category.id}
            type="button"
            onClick={() => onSelect(category.id)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
              active
                ? "bg-slate-900 text-white shadow-xs"
                : "border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
            }`}
          >
            <Icon className={`h-4 w-4 ${active ? "text-rose-400" : "text-slate-400"}`} />
            {category.label}
          </button>
        );
      })}
    </div>
  );
}
