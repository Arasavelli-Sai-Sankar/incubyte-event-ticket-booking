import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import { AdminRoute } from "./components/common/AdminRoute";
import { ProtectedRoute } from "./components/common/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import { AdminLayout } from "./layouts/AdminLayout";
import { MainLayout } from "./layouts/MainLayout";

import { HomePage } from "./pages/public/HomePage";
import { BrowseEventsPage } from "./pages/public/BrowseEventsPage";
import { SearchEventsPage } from "./pages/public/SearchEventsPage";
import { EventDetailsPage } from "./pages/public/EventDetailsPage";
import { LoginPage } from "./pages/public/LoginPage";
import { RegisterPage } from "./pages/public/RegisterPage";

import { UserDashboardPage } from "./pages/user/UserDashboardPage";
import { BookTicketsPage } from "./pages/user/BookTicketsPage";
import { BookingConfirmationPage } from "./pages/user/BookingConfirmationPage";
import { MyBookingsPage } from "./pages/user/MyBookingsPage";

import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage";
import { EventManagementPage } from "./pages/admin/EventManagementPage";
import { CreateEventPage } from "./pages/admin/CreateEventPage";
import { EditEventPage } from "./pages/admin/EditEventPage";

function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <p className="text-sm font-bold uppercase tracking-wider text-rose-600">
        404
      </p>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900">
        Page not found
      </h1>
      <p className="mt-2 text-sm text-slate-500">
        The page you requested does not exist or may have moved.
      </p>
      <Link
        to="/"
        className="mt-6 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
      >
        Back to Home
      </Link>
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/events" element={<BrowseEventsPage />} />
            <Route path="/events/search" element={<SearchEventsPage />} />
            <Route path="/events/:id" element={<EventDetailsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <UserDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/events/:id/book"
              element={
                <ProtectedRoute>
                  <BookTicketsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/bookings/:id/confirmation"
              element={
                <ProtectedRoute>
                  <BookingConfirmationPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-bookings"
              element={
                <ProtectedRoute>
                  <MyBookingsPage />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<NotFoundPage />} />
          </Route>

          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }
          >
            <Route index element={<AdminDashboardPage />} />
            <Route path="events" element={<EventManagementPage />} />
            <Route path="events/new" element={<CreateEventPage />} />
            <Route path="events/:id/edit" element={<EditEventPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
