import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => (location.pathname === path ? "bg-slate-800/80 text-white" : "text-slate-300");

  const handleLogout = () => {
    logout();
    navigate("/auth");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-50">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-6 md:flex-row md:py-10">
        <aside className="glass-panel flex w-full flex-row items-center justify-between gap-4 px-4 py-3 md:w-64 md:flex-col md:items-stretch md:py-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-campus-blue via-campus-purple to-campus-pink text-lg font-extrabold shadow-lg shadow-campus-purple/30">
              CC
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">CampusConnect</div>
              <div className="text-sm font-medium text-slate-100">Event Management</div>
            </div>
          </div>

          <nav className="flex items-center gap-2 text-sm md:w-full md:flex-col md:items-stretch">
            <Link
              to="/"
              className={`btn-ghost w-full justify-start px-3 py-2 text-xs md:text-sm ${isActive("/")}`}
            >
              Browse Events
            </Link>
            <Link
              to="/recommended"
              className={`btn-ghost w-full justify-start px-3 py-2 text-xs md:text-sm ${isActive("/recommended")}`}
            >
              ✨ For You
            </Link>
            {user && (
              <Link
                to="/profile"
                className={`btn-ghost w-full justify-start px-3 py-2 text-xs md:text-sm ${isActive("/profile")}`}
              >
                My Profile
              </Link>
            )}
            {user?.role === "ADMIN" && (
              <Link
                to="/admin/events"
                className={`btn-ghost w-full justify-start px-3 py-2 text-xs md:text-sm ${isActive(
                  "/admin/events"
                )}`}
              >
                Admin Dashboard
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-3 text-xs text-slate-300 md:mt-auto md:w-full md:flex-col md:items-stretch">
            {user ? (
              <>
                <div className="flex flex-1 items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-[11px] font-semibold uppercase text-slate-100">
                    {user.name
                      .split(" ")
                      .map((p) => p[0])
                      .join("")
                      .slice(0, 2)}
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-100">{user.name}</div>
                    <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">{user.role}</div>
                  </div>
                </div>
                <button onClick={handleLogout} className="btn-ghost px-3 py-1.5 text-[11px]">
                  Sign out
                </button>
              </>
            ) : (
              <button onClick={() => navigate("/auth")} className="btn-primary px-3 py-1.5 text-[11px]">
                Sign in / Register
              </button>
            )}
          </div>
        </aside>

        <main className="flex-1">
          <div className="glass-panel h-full p-4 md:p-6">
            <header className="mb-4 flex flex-col gap-2 border-b border-slate-800/70 pb-4 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-slate-900/70 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-slate-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
                  Live Campus Events Portal
                </div>
                <div className="mt-2 text-xl font-semibold text-slate-50 md:text-2xl">CampusConnect</div>
                <div className="text-xs text-slate-400">
                  Centralized event management for students, clubs, and coordinators.
                </div>
              </div>
              <div className="flex flex-wrap gap-2 text-[11px]">
                <span className="tag border border-emerald-500/40 bg-emerald-500/10 text-emerald-300">
                  Online Registration
                </span>
                <span className="tag border border-campus-purple/40 bg-campus-purple/15 text-campus-purple-200">
                  Centralized Management
                </span>
                <span className="tag border border-sky-500/40 bg-sky-500/10 text-sky-200">Role Based Access</span>
                <span className="tag border border-amber-500/40 bg-amber-500/10 text-amber-200">QR Attendance</span>
              </div>
            </header>
            <div>{children}</div>
          </div>
        </main>
      </div>
    </div>
  );
}

