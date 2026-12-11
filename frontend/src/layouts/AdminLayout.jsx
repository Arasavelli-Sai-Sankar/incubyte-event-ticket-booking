import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CalendarCog,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  Ticket,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export function AdminLayout() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  const navClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
      isActive
        ? "bg-rose-600 text-white shadow-xs"
        : "text-slate-300 hover:bg-slate-800 hover:text-white"
    }`;

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0B1120] p-5 text-white">
      <div className="flex items-center justify-between">
        <Link to="/admin" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-600">
            <Ticket className="h-5 w-5 text-white" />
          </span>
          <div>
            <span className="block text-base font-bold leading-none">
              StagePass
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
              Admin Console
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="mt-8 flex-1 space-y-1.5">
        <NavLink
          to="/admin"
          end
          onClick={() => setSidebarOpen(false)}
          className={navClass}
        >
          <LayoutDashboard className="h-4 w-4" />
          Overview
        </NavLink>
        <NavLink
          to="/admin/events"
          end
          onClick={() => setSidebarOpen(false)}
          className={navClass}
        >
          <CalendarCog className="h-4 w-4" />
          Manage Events
        </NavLink>
        <NavLink
          to="/admin/events/new"
          onClick={() => setSidebarOpen(false)}
          className={navClass}
        >
          <PlusCircle className="h-4 w-4" />
          Create Event
        </NavLink>
      </nav>

      <div className="space-y-3 border-t border-slate-800 pt-4">
        <div className="rounded-xl bg-slate-900 px-3.5 py-2.5">
          <p className="text-xs font-semibold text-white">{user?.name}</p>
          <p className="truncate text-[11px] text-slate-400">{user?.email}</p>
        </div>

        <Link
          to="/"
          className="flex items-center gap-2 rounded-xl border border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Storefront
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-600/15"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 w-64">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-semibold text-slate-700"
          >
            <Menu className="h-4 w-4" />
            Admin Menu
          </button>
          <Link to="/" className="text-xs font-semibold text-rose-600">
            Storefront
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
