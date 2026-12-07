import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../hooks/useAuth";

interface EventSummary {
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
  registrations: { id: number }[];
  organizer: { id: number; name: string };
}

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
}

export default function EventsPage() {
  const [events, setEvents] = useState<EventSummary[]>([]);
  const [recommendations, setRecommendations] = useState<RecommendedEvent[]>([]);
  const [basedOnHistory, setBasedOnHistory] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [eventsRes, recsRes] = await Promise.allSettled([
          axios.get<EventSummary[]>("/api/events"),
          axios.get("/api/recommendations", { params: { limit: 4 } }),
        ]);

        if (eventsRes.status === "fulfilled") {
          setEvents(eventsRes.value.data);
        } else {
          setError("Unable to load events. Please try again.");
        }

        if (recsRes.status === "fulfilled" && recsRes.value.data?.recommendations) {
          setRecommendations(recsRes.value.data.recommendations);
          setBasedOnHistory(recsRes.value.data.basedOnHistory);
        }
      } catch {
        setError("Unable to load events. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user?.id]);

  if (loading) {
    return <div className="text-sm text-slate-300">Loading events and recommendations...</div>;
  }

  if (error) {
    return <div className="text-sm text-red-300">{error}</div>;
  }

  return (
    <div className="space-y-8">
      {/* ------------------------------------------------------------- */}
      {/* AI RECOMMENDATION SECTION: "Recommended for You"               */}
      {/* ------------------------------------------------------------- */}
      {recommendations.length > 0 && (
        <section className="space-y-3 rounded-2xl border border-campus-purple/40 bg-gradient-to-br from-campus-purple/10 via-slate-900/40 to-slate-950/60 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-campus-purple/30 text-xs text-campus-purple-200">
                  ✨
                </span>
                <h2 className="text-base font-semibold text-slate-50 sm:text-lg">
                  Recommended for You
                </h2>
                <span className="tag border border-campus-purple/50 bg-campus-purple/20 text-[10px] text-campus-purple-200">
                  {basedOnHistory ? "AI Personalized" : "Trending"}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-400">
                {basedOnHistory
                  ? "Ranked based on your department, interests, skills, and past attendance"
                  : "Campus picks for you • Complete your profile interests for deeper AI personalization"}
              </p>
            </div>
            <Link
              to="/recommended"
              className="text-xs font-semibold text-campus-purple-200 transition hover:text-campus-pink"
            >
              View all recommendations →
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {recommendations.map((event) => {
              const start = new Date(event.startTime);
              const end = new Date(event.endTime);
              return (
                <Link
                  key={event.id}
                  to={`/events/${event.id}`}
                  className="group flex flex-col justify-between rounded-2xl border border-campus-purple/30 bg-slate-900/70 p-4 text-sm shadow-md transition hover:border-campus-purple hover:bg-slate-900/90 hover:shadow-campus-purple/20"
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
                        <span className="rounded-md border border-emerald-500/40 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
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
                      {typeof event.capacity === "number" && (
                        <span className="tag border border-emerald-500/40 bg-emerald-500/10 text-emerald-300">
                          {event.registrationCount}/{event.capacity} seats
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-1 border-t border-slate-800/80 pt-2 text-[11px]">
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
        </section>
      )}

      {/* ------------------------------------------------------------- */}
      {/* ALL UPCOMING CAMPUS EVENTS SECTION                             */}
      {/* ------------------------------------------------------------- */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-slate-50">All Upcoming Events</h2>
          {user && (
            <div className="text-[11px] text-slate-400">
              Signed in as <span className="font-semibold text-slate-200">{user.name}</span> ({user.role})
            </div>
          )}
        </div>
        {events.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-700/80 bg-slate-900/40 px-4 py-6 text-sm text-slate-400">
            No events have been published yet. Admins can create new events from the Admin Dashboard.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {events.map((event) => {
              const registered = user && event.registrations.some((r) => r.id === user.id);
              const start = new Date(event.startTime);
              const end = new Date(event.endTime);
              return (
                <Link
                  key={event.id}
                  to={`/events/${event.id}`}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4 text-sm shadow-md shadow-slate-950/60 transition hover:border-campus-purple/70 hover:bg-slate-900/90 hover:shadow-campus-purple/30"
                >
                  <div>
                    <div className="mb-1 flex items-start justify-between gap-2">
                      <div>
                        {event.category && (
                          <span className="mb-1 inline-block tag border border-sky-500/40 bg-sky-500/10 text-[10px] text-sky-200">
                            {event.category}
                          </span>
                        )}
                        <h3 className="text-base font-semibold text-slate-50 group-hover:text-white">{event.title}</h3>
                      </div>
                      <span className="tag border border-sky-500/40 bg-sky-500/10 text-[10px] text-sky-200">
                        {start.toLocaleDateString(undefined, { day: "2-digit", month: "short" })} •{" "}
                        {start.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                    <p className="mb-2 line-clamp-2 text-xs text-slate-400">{event.description}</p>
                    <div className="flex flex-wrap gap-2 text-[11px] text-slate-400">
                      <span className="tag border border-slate-700/80 bg-slate-900/60">
                        📍 <span className="ml-1">{event.location}</span>
                      </span>
                      {event.department && (
                        <span className="tag border border-slate-700/80 bg-slate-900/60">
                          🎓 <span className="ml-1">{event.department}</span>
                        </span>
                      )}
                      {typeof event.capacity === "number" && (
                        <span className="tag border border-emerald-500/40 bg-emerald-500/10 text-emerald-300">
                          {event.registrations.length}/{event.capacity} seats
                        </span>
                      )}
                      <span className="tag border border-slate-700/80 bg-slate-900/60">
                        👤 <span className="ml-1 text-slate-200">{event.organizer.name}</span>
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                    <span>{end.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })} end time</span>
                    <span className="font-semibold text-campus-purple-200 group-hover:text-campus-pink">
                      {registered ? "View registration" : "View & register →"}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

