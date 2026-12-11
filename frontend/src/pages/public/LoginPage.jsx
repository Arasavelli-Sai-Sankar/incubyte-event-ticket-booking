import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lock, Mail, Ticket } from "lucide-react";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { useAuth } from "../../context/AuthContext";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const redirectTo = location.state?.from
    ? `${location.state.from.pathname}${location.state.from.search || ""}`
    : null;

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      setSubmitting(true);
      setError("");
      const user = await login({ email, password });
      if (user.role === "admin") {
        const adminTarget =
          redirectTo && redirectTo.startsWith("/admin") ? redirectTo : "/admin";
        navigate(adminTarget, { replace: true });
      } else if (redirectTo && !redirectTo.startsWith("/admin")) {
        navigate(redirectTo, { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemo(demoEmail, demoPassword) {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError("");
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-5xl items-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid w-full overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg lg:grid-cols-12">
        <div className="hidden flex-col justify-between bg-[#0B1120] p-10 text-white lg:col-span-5 lg:flex">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-600">
                <Ticket className="h-5 w-5 text-white" />
              </span>
              <span className="text-lg font-bold">StagePass</span>
            </div>
            <h2 className="mt-10 text-3xl font-extrabold leading-tight">
              Welcome back to the front row.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Sign in to reserve seats, view your digital passes, or manage
              upcoming events.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 text-xs text-slate-300">
            <p className="font-semibold text-white">Seeded Quick Demo Accounts</p>
            <p className="mt-1 text-slate-400">
              Click below to auto-fill seeded credentials:
            </p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => fillDemo("alex@stagepass.com", "User123!")}
                className="rounded-lg bg-slate-800 px-3 py-1.5 font-semibold text-white hover:bg-slate-700"
              >
                Demo User
              </button>
              <button
                type="button"
                onClick={() => fillDemo("admin@stagepass.com", "Admin123!")}
                className="rounded-lg bg-rose-600/20 px-3 py-1.5 font-semibold text-rose-300 ring-1 ring-rose-500/30 hover:bg-rose-600/30"
              >
                Demo Admin
              </button>
            </div>
          </div>
        </div>

        <div className="p-8 sm:p-10 lg:col-span-7">
          <h1 className="text-2xl font-extrabold text-slate-900">
            Sign in to your account
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            New to StagePass?{" "}
            <Link
              to="/register"
              className="font-semibold text-rose-600 hover:text-rose-700"
            >
              Create an account
            </Link>
          </p>

          <div className="mt-6">
            <ErrorAlert message={error} />
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-rose-500"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-10 text-sm text-slate-900 outline-none focus:border-rose-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-rose-600 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-rose-700 disabled:opacity-60"
            >
              {submitting ? "Signing in..." : "Sign in"}
            </button>

            {/* Mobile demo buttons */}
            <div className="flex flex-wrap gap-2 pt-2 lg:hidden">
              <button
                type="button"
                onClick={() => fillDemo("alex@stagepass.com", "User123!")}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
              >
                Fill Demo User
              </button>
              <button
                type="button"
                onClick={() => fillDemo("admin@stagepass.com", "Admin123!")}
                className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700"
              >
                Fill Demo Admin
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
