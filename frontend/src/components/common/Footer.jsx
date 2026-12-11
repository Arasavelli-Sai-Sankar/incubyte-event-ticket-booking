import { Link } from "react-router-dom";
import { Ticket } from "lucide-react";

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-[#0B1120] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5 text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-600">
                <Ticket className="h-4 w-4 text-white" />
              </span>
              <span className="text-base font-bold tracking-tight">StagePass</span>
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
              Curated concerts, summits, stadium clashes, and live theatre with
              instant atomic seat reservations and hassle-free pre-event
              cancellations.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Discover
            </h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/events" className="hover:text-white">
                  All Upcoming Events
                </Link>
              </li>
              <li>
                <Link
                  to="/events/search?category=concert"
                  className="hover:text-white"
                >
                  Concerts &amp; Music
                </Link>
              </li>
              <li>
                <Link
                  to="/events/search?category=conference"
                  className="hover:text-white"
                >
                  Tech Conferences
                </Link>
              </li>
              <li>
                <Link
                  to="/events/search?category=sports"
                  className="hover:text-white"
                >
                  Sports &amp; Runs
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Account
            </h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/dashboard" className="hover:text-white">
                  User Dashboard
                </Link>
              </li>
              <li>
                <Link to="/my-bookings" className="hover:text-white">
                  My Bookings
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white">
                  Sign in
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>&copy; {CURRENT_YEAR} StagePass Event Ticketing.</p>
          <p>Built with React, Tailwind CSS, Express &amp; MongoDB.</p>
        </div>
      </div>
    </footer>
  );
}
