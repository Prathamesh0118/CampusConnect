import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import QrScanner from "../components/QrScanner";
import { useAuth } from "../hooks/useAuth";

interface ScannedStudent {
  id: number;
  name: string;
  email: string;
  division: string | null;
  rollNumber: string | null;
}

interface ScannedEvent {
  id: number;
  title: string;
}

interface ScanResponse {
  message?: string;
  student?: ScannedStudent;
  event?: ScannedEvent;
  registration?: {
    id: number;
    attended: boolean;
    createdAt: string;
  };
}

export default function ScanAttendancePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [eventTitle, setEventTitle] = useState("");
  const [scanResult, setScanResult] = useState<ScanResponse | null>(null);

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }
    if (user.role !== "ADMIN") {
      navigate("/");
      return;
    }
    axios.get(`/api/events/${id}`).then((res) => setEventTitle(res.data.title)).catch(() => {});
  }, [id, user, navigate]);

  const handleScan = async (token: string) => {
    setMessage(null);
    setError(null);
    setScanResult(null);
    try {
      const res = await axios.post("/api/events/attendance/scan", { token, eventId: id });
      setMessage(res.data.message ?? "Attendance marked successfully!");
      setScanResult(res.data);
    } catch (err: any) {
      const msg = err.response?.data?.message ?? "Scan failed.";
      if (err.response?.status === 409) {
        setMessage(msg);
        setScanResult(err.response.data);
      } else {
        setError(msg);
      }
    }
  };

  return (
    <div className="space-y-5">
      <button
        onClick={() => navigate(`/events/${id}`)}
        className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-200"
      >
        ← Back to event
      </button>

      <div className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-5">
        <h2 className="mb-1 text-lg font-semibold text-slate-50">Scan Student QR</h2>
        <p className="mb-4 text-xs text-slate-400">
          {eventTitle ? `Mark attendance for "${eventTitle}"` : "Point your camera at the student QR code."}
        </p>

        {message && (
          <div
            className={`mb-3 rounded-lg border px-3 py-2 text-xs ${
              message.includes("Already")
                ? "border-amber-500/50 bg-amber-500/10 text-amber-200"
                : "border-emerald-500/50 bg-emerald-500/10 text-emerald-200"
            }`}
          >
            {message}
          </div>
        )}
        {error && (
          <div className="mb-3 rounded-lg border border-red-500/50 bg-red-500/10 px-3 py-2 text-xs text-red-200">
            {error}
          </div>
        )}

        {scanResult?.student && (
          <div className="mb-4 rounded-xl border border-slate-700/80 bg-slate-900/60 p-4 text-xs">
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">Scanned student</div>
            <div className="grid gap-2">
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Name</span>
                <span className="font-medium text-slate-100">{scanResult.student.name}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Email</span>
                <span className="font-medium text-slate-100">{scanResult.student.email}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Division</span>
                <span className="font-medium text-slate-100">{scanResult.student.division ?? "—"}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Roll Number</span>
                <span className="font-medium text-slate-100">{scanResult.student.rollNumber ?? "—"}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Event</span>
                <span className="font-medium text-slate-100">{scanResult.event?.title ?? eventTitle}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Attendance Status</span>
                <span
                  className={`font-medium ${
                    scanResult.registration?.attended
                      ? "text-emerald-300"
                      : "text-amber-200"
                  }`}
                >
                  {scanResult.registration?.attended ? "Checked In" : "Registered"}
                </span>
              </div>
            </div>
          </div>
        )}

        <QrScanner onScan={handleScan} onError={setError} />

        <p className="mt-4 text-[11px] text-slate-500">
          Only admins can scan student QR codes. Duplicate check-ins are prevented with "Already Checked In".
        </p>
      </div>
    </div>
  );
}