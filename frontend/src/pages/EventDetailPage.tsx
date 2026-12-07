import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../hooks/useAuth";
import RegistrationQr from "../components/RegistrationQr";
import QrScanner from "../components/QrScanner";

interface Registration {
  id: number;
  attended: boolean;
  createdAt: string;
  user: { id: number; name: string; email: string; division: string | null; rollNumber: string | null };
}

interface EventDetail {
  id: number;
  title: string;
  description: string;
  location: string;
  startTime: string;
  endTime: string;
  capacity: number | null;
  category?: string | null;
  department?: string | null;
  skills?: string | null;
  eligibility?: string | null;
  organizer: { id: number; name: string };
  registrations: Registration[];
}

interface SimilarEvent {
  id: number;
  title: string;
  startTime: string;
  location: string;
  similarity: number;
}

export default function EventDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState<EventDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [registering, setRegistering] = useState(false);
  const [checkinQr, setCheckinQr] = useState<string | null>(null);
  const [scanMessage, setScanMessage] = useState<string | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [similarEvents, setSimilarEvents] = useState<SimilarEvent[]>([]);
  const { user } = useAuth();

  const load = async () => {
    try {
      const res = await axios.get<EventDetail>(`/api/events/${id}`);
      setEvent(res.data);
    } catch {
      setError("Unable to load event.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (user?.role === "ADMIN" && id) {
      axios
        .get(`/api/events/${id}/checkin-qr`)
        .then((res) => setCheckinQr(res.data.qrDataUrl))
        .catch(() => {});
    }
  }, [user, id]);

  useEffect(() => {
    if (!id) return;
    axios
      .get(`/api/recommendations/similar/${id}`, { params: { limit: 3 } })
      .then((res) => setSimilarEvents(res.data.similar))
      .catch(() => {});
  }, [id]);

  const handleRegister = async () => {
    if (!user) {
      navigate("/auth");
      return;
    }
    setRegistering(true);
    setError(null);
    try {
      await axios.post(`/api/events/${id}/register`);
      await load();
    } catch (err: any) {
      setError(err.response?.data?.message ?? "Could not register for event.");
    } finally {
      setRegistering(false);
    }
  };

  const handleAdminScan = async (token: string) => {
    setScanMessage(null);
    setScanError(null);
    try {
      const res = await axios.post("/api/events/attendance/scan", { token, eventId: id });
      setScanMessage(res.data.message ?? "Attendance marked!");
      await load();
    } catch (err: any) {
      const msg = err.response?.data?.message ?? "Scan failed.";
      if (err.response?.status === 409) {
        setScanMessage(msg);
        await load();
      } else {
        setScanError(msg);
      }
    }
  };

  if (loading) return <div className="text-sm text-slate-300">Loading event...</div>;
  if (error && !event) return <div className="text-sm text-red-300">{error}</div>;
  if (!event) return <div className="text-sm text-slate-300">Event not found.</div>;

  const start = new Date(event.startTime);
  const end = new Date(event.endTime);
  const alreadyRegistered = !!user && event.registrations.some((r) => r.user.id === user.id);
  const myRegistration = user ? event.registrations.find((r) => r.user.id === user.id) : null;

  return (
    <div className="space-y-5">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-200"
      >
        ← Back to events
      </button>

      <div className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-5 shadow-md shadow-slate-950/60">
        <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-slate-50">{event.title}</h2>
            <p className="text-xs text-slate-400">
              Organized by <span className="font-medium text-slate-200">{event.organizer.name}</span>
            </p>
          </div>
          <div className="flex flex-col items-end gap-1 text-[11px]">
            <span className="tag border border-sky-500/40 bg-sky-500/10 text-sky-200">
              {start.toLocaleDateString(undefined, {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </span>
            <span className="tag border border-slate-700/80 bg-slate-900/60">
              {start.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })} –{" "}
              {end.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
            </span>
          </div>
        </div>
        <p className="mb-3 text-sm text-slate-300">{event.description}</p>
        <div className="mb-4 flex flex-wrap gap-2 text-[11px] text-slate-400">
          {event.category && (
            <span className="tag border border-campus-purple/40 bg-campus-purple/15 text-campus-purple-200">
              🏷️ <span className="ml-1 font-medium">{event.category}</span>
            </span>
          )}
          {event.department && (
            <span className="tag border border-slate-700/80 bg-slate-900/60">
              🎓 <span className="ml-1">{event.department}</span>
            </span>
          )}
          {event.eligibility && (
            <span className="tag border border-amber-500/30 bg-amber-500/10 text-amber-300">
              📋 <span className="ml-1">{event.eligibility}</span>
            </span>
          )}
          {event.skills && (
            <span className="tag border border-sky-500/30 bg-sky-500/10 text-sky-200">
              💡 <span className="ml-1">{event.skills}</span>
            </span>
          )}
          <span className="tag border border-slate-700/80 bg-slate-900/60">
            📍 <span className="ml-1">{event.location}</span>
          </span>
          {typeof event.capacity === "number" && (
            <span className="tag border border-emerald-500/40 bg-emerald-500/10 text-emerald-300">
              {event.registrations.length}/{event.capacity} seats filled
            </span>
          )}
          <span className="tag border border-slate-700/80 bg-slate-900/60">
            👥 <span className="ml-1">{event.registrations.length} registered</span>
          </span>
        </div>

        {error && <div className="mb-3 rounded-lg border border-red-500/50 bg-red-500/10 px-3 py-2 text-xs text-red-200">{error}</div>}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-[11px] text-slate-400">
            {user ? (
              alreadyRegistered ? (
                <span className="text-emerald-300">You are registered for this event.</span>
              ) : (
                "Click register to secure your spot."
              )
            ) : (
              "Sign in to register and track your attendance."
            )}
          </div>
          <button
            onClick={handleRegister}
            disabled={registering || alreadyRegistered}
            className="btn-primary px-4 py-2 text-xs"
          >
            {alreadyRegistered ? "Registered" : registering ? "Registering..." : "Register for event"}
          </button>
        </div>
      </div>

      {alreadyRegistered && user?.role !== "ADMIN" && (
        <div className="grid gap-4 md:grid-cols-2">
          <RegistrationQr eventId={event.id} />
          <div className="flex flex-col justify-center gap-3 rounded-xl border border-slate-800/80 bg-slate-900/60 p-4">
            <div>
              <div className="text-xs font-semibold text-slate-100">Registration</div>
              <div className="text-[11px] text-slate-400">
                Your QR code is shown for the event entrance scanner.
              </div>
            </div>
            {myRegistration?.attended && (
              <span className="text-[11px] text-emerald-300">You have already checked in.</span>
            )}
          </div>
        </div>
      )}

      {user?.role === "ADMIN" && (
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-800/80 bg-slate-950/70 p-4">
              <div className="mb-3 text-xs font-semibold text-slate-100">Event Check-in QR</div>
              <p className="mb-3 text-[11px] text-slate-400">
                Display this QR at the venue. Students scan it to check in automatically.
              </p>
              {checkinQr ? (
                <div className="flex justify-center">
                  <img src={checkinQr} alt="Event check-in QR" className="rounded-lg bg-white p-2" width={200} height={200} />
                </div>
              ) : (
                <div className="text-xs text-slate-500">Loading event QR...</div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-800/80 bg-slate-950/70 p-4">
              <div className="mb-3 text-xs font-semibold text-slate-100">Scan Student QR</div>
              <p className="mb-3 text-[11px] text-slate-400">
                Scan a student&apos;s registration QR to mark their attendance.
              </p>
              {scanMessage && (
                <div className="mb-2 rounded-lg border border-emerald-500/50 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
                  {scanMessage}
                </div>
              )}
              {scanError && (
                <div className="mb-2 rounded-lg border border-red-500/50 bg-red-500/10 px-3 py-2 text-xs text-red-200">
                  {scanError}
                </div>
              )}
              <QrScanner onScan={handleAdminScan} onError={setScanError} />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800/80 bg-slate-950/70 p-4 text-xs text-slate-300">
            <div className="mb-2 flex items-center justify-between text-[11px]">
              <span className="font-semibold text-slate-100">Registrations & Attendance</span>
              <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] text-emerald-300">
                {event.registrations.filter((r) => r.attended).length} checked in
              </span>
            </div>
            {event.registrations.length === 0 ? (
              <div className="text-slate-500">No registrations yet.</div>
            ) : (
              <div className="max-h-72 space-y-1 overflow-y-auto rounded-xl border border-slate-800/80 bg-slate-900/60 p-2">
                {event.registrations.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between rounded-lg px-2 py-1 hover:bg-slate-800/60"
                  >
                    <div>
                      <div className="text-xs font-medium text-slate-100">{r.user.name}</div>
                      <div className="text-[11px] text-slate-400">{r.user.email}</div>
                      {r.user.division && r.user.rollNumber && (
                        <span className="tag border border-slate-700/80 bg-slate-900/60">
                          Div {r.user.division} • Roll {r.user.rollNumber}
                        </span>
                      )}
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] ${
                        r.attended
                          ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/40"
                          : "bg-amber-500/10 text-amber-200 border border-amber-500/40"
                      }`}
                    >
                      {r.attended ? "Checked in" : "Registered"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {similarEvents.length > 0 && (
        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4">
          <div className="mb-3 text-xs font-semibold text-slate-100">🤖 You might also like</div>
          <div className="grid gap-3 md:grid-cols-3">
            {similarEvents.map((e) => (
              <Link
                key={e.id}
                to={`/events/${e.id}`}
                className="rounded-xl border border-slate-800/80 bg-slate-950/70 p-3 text-xs transition hover:border-campus-purple/70 hover:bg-slate-900/80"
              >
                <div className="mb-1 font-semibold text-slate-100">{e.title}</div>
                <div className="text-[11px] text-slate-400">
                  {new Date(e.startTime).toLocaleDateString(undefined, { day: "2-digit", month: "short" })} • {e.location}
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
