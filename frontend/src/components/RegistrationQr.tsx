import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

interface RegistrationQrProps {
  eventId: number;
}

export default function RegistrationQr({ eventId }: RegistrationQrProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const profileComplete = !!user?.division && !!user?.rollNumber;

  useEffect(() => {
    if (!profileComplete) {
      setLoading(false);
      setError("Please complete your profile (Division and Roll Number) before generating your attendance QR.");
      return;
    }
    const load = async () => {
      try {
        const res = await axios.get(`/api/events/my-qr`);
        setQrDataUrl(res.data.qrDataUrl);
      } catch (err: any) {
        setError(
          err.response?.data?.message ??
            "Please complete your profile (Division and Roll Number) before generating your attendance QR."
        );
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [eventId, profileComplete]);

  if (loading) return <div className="text-xs text-slate-400">Loading QR code...</div>;

  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-slate-800/80 bg-slate-900/60 p-4">
      <div className="text-center">
        <div className="text-xs font-semibold text-slate-100">Your Attendance QR Code</div>
        <div className="text-[11px] text-slate-400">Show this at the event entrance</div>
      </div>
      {error ? (
        <div className="rounded-lg border border-amber-500/50 bg-amber-500/10 px-3 py-2 text-center text-[11px] text-amber-200">
          {error}
        </div>
      ) : (
        qrDataUrl && (
          <img src={qrDataUrl} alt="Attendance QR code" className="rounded-lg bg-white p-2" width={200} height={200} />
        )
      )}
      {!profileComplete && (
        <Link to="/profile" className="btn-primary px-3 py-1.5 text-[11px]">
          Complete your profile
        </Link>
      )}
    </div>
  );
}
