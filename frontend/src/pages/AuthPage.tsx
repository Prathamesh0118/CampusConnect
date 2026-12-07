import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function AuthPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === "login") {
        await login(email, password);
        navigate("/");
      } else {
        await register(name, email, password);
        navigate("/");
      }
    } catch (err: any) {
      setError(err.response?.data?.message ?? "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-6">
      <div className="rounded-2xl bg-gradient-to-r from-campus-blue/40 via-campus-purple/40 to-campus-pink/40 p-[1px] shadow-xl shadow-campus-purple/40">
        <div className="glass-panel p-6 sm:p-8">
          <h2 className="mb-1 text-lg font-semibold text-slate-50 sm:text-xl">
            {mode === "login" ? "Welcome back" : "Create your campus account"}
          </h2>
          <p className="mb-6 text-xs text-slate-400 sm:text-sm">
            {mode === "login"
              ? "Sign in to register for college events and manage your participation."
              : "Register once and use CampusConnect as a unified portal for all campus events."}
          </p>

          <form onSubmit={onSubmit} className="space-y-4">
            {mode === "register" && (
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Full name</label>
                <input
                  className="input"
                  placeholder="E.g. Prathamesh Kalwane"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            )}
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">University email</label>
              <input
                type="email"
                className="input"
                placeholder="you@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Password</label>
              <input
                type="password"
                className="input"
                placeholder="Minimum 6 characters"
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && <div className="rounded-lg border border-red-500/50 bg-red-500/10 px-3 py-2 text-xs text-red-200">{error}</div>}
            <button type="submit" className="btn-primary w-full py-2.5 text-sm" disabled={loading}>
              {loading ? "Please wait..." : mode === "login" ? "Sign in" : "Register"}
            </button>
          </form>

          <div className="mt-4 flex items-center justify-between text-[11px] text-slate-400">
            <div>
              {mode === "login" ? "New to CampusConnect?" : "Already registered?"}{" "}
              <button
                type="button"
                className="font-semibold text-campus-purple-200 hover:text-campus-pink"
                onClick={() => {
                  setMode(mode === "login" ? "register" : "login");
                  setError(null);
                }}
              >
                {mode === "login" ? "Create account" : "Sign in"}
              </button>
            </div>
          </div>
        </div>
      </div>
      <p className="text-center text-[11px] text-slate-500">
        First registered user automatically becomes <span className="font-semibold text-emerald-300">Admin</span> and
        can create events and manage attendance.
      </p>
    </div>
  );
}

