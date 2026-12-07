import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../hooks/useAuth";

interface RecommendedEvent {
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
  registrationCount: number;
  score: number;
  matchPercentage: number;
  reason: string;
  reasons?: string[];
}

export default function RecommendationsPage() {
  const [recommendations, setRecommendations] = useState<RecommendedEvent[]>([]);
  const [basedOnHistory, setBasedOnHistory] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        const res = await axios.get("/api/recommendations", { params: { limit: 12 } });
        setRecommendations(res.data.recommendations);
        setBasedOnHistory(res.data.basedOnHistory);
      } catch {
        setError("Unable to load recommendations. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchRecommendations();
  }, [user?.id]);

  if (loading) {
    return <div className="text-sm text-slate-300">Finding events tailored for you...</div>;
  }

  if (error) {
    return <div className="text-sm text-red-300">{error}</div>;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl">✨</span>
            <h2 className="text-lg font-semibold text-slate-50">AI Recommended For You</h2>
            <span className="tag border border-campus-purple/40 bg-campus-purple/15 text-campus-purple-200">
              {basedOnHistory ? "Personalized" : "Trending"}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            {basedOnHistory
              ? "Ranked using our multi-criteria matching algorithm (department, semester, interests, skills & attendance history)."
              : "Showing trending & upcoming events. Complete your profile interests and skills for personalized picks!"}
          </p>
        </div>
        {user && (
          <Link
            to="/profile"
            className="btn-ghost border border-slate-700/80 px-3 py-1.5 text-xs text-slate-300 hover:border-campus-purple"
          >
            ⚙️ Edit AI Preferences
          </Link>
        )}
      </div>

      {recommendations.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-700/80 bg-slate-900/40 px-4 py-8 text-center text-sm text-slate-400">
          <p className="font-medium text-slate-300">No upcoming events to recommend right now.</p>
          <p className="mt-1 text-xs text-slate-500">Check back soon or ask coordinators to publish new events!</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {recommendations.map((event) => {
            const start = new Date(event.startTime);
            return (
              <Link
                key={event.id}
                to={`/events/${event.id}`}
                className="group flex flex-col justify-between rounded-2xl border border-campus-purple/30 bg-slate-900/70 p-4 text-sm shadow-md transition hover:border-campus-purple hover:bg-slate-900/90 hover:shadow-campus-purple/30"
              >
                <div>
                  <div className="mb-1.5 flex items-start justify-between gap-2">
                    <div>
                      {event.category && (
                        <span className="mb-1 inline-block tag border border-campus-purple/40 bg-campus-purple/15 text-[10px] text-campus-purple-200">
                          {event.category}
                        </span>
                      )}
                      <h3 className="text-base font-semibold text-slate-50 group-hover:text-white">
                        {event.title}
                      </h3>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="tag border border-sky-500/40 bg-sky-500/10 text-[10px] text-sky-200">
                        {start.toLocaleDateString(undefined, { day: "2-digit", month: "short" })}
                      </span>
                      <span className="rounded-md border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                        {event.matchPercentage}% Match
                      </span>
                    </div>
                  </div>

                  <p className="mb-2 line-clamp-2 text-xs text-slate-400">{event.description}</p>

                  <div className="flex flex-wrap gap-2 text-[11px] text-slate-400">
                    <span className="tag border border-slate-700/80 bg-slate-900/60">
                      📍 <span className="ml-1">{event.location}</span>
                    </span>
                    {event.department && event.department !== "All Departments" && (
                      <span className="tag border border-slate-700/80 bg-slate-900/60">
                        🎓 <span className="ml-1">{event.department}</span>
                      </span>
                    )}
                    {event.skills && (
                      <span className="tag border border-slate-700/80 bg-slate-900/60">
                        💡 <span className="ml-1">{event.skills}</span>
                      </span>
                    )}
                    {typeof event.capacity === "number" && (
                      <span className="tag border border-emerald-500/40 bg-emerald-500/10 text-emerald-300">
                        {event.registrationCount}/{event.capacity} seats
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-1 border-t border-slate-800/80 pt-2.5 text-[11px]">
                  <span className="inline-flex items-center gap-1 font-medium text-campus-purple-200">
                    🤖 {event.reason}
                  </span>
                  <span className="font-semibold text-campus-purple-200 group-hover:text-campus-pink">
                    View & register →
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
