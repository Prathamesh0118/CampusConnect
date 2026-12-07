import { FormEvent, useEffect, useState } from "react";
import axios from "axios";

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
}

export default function AdminEventsPage() {
  const [events, setEvents] = useState<EventSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({
    title: "",
    description: "",
    location: "",
    startTime: "",
    endTime: "",
    capacity: "",
    category: "",
    department: "",
    skills: "",
    eligibility: "",
  });

  const load = async () => {
    try {
      const res = await axios.get<EventSummary[]>("/api/events");
      setEvents(res.data);
    } catch {
      setError("Failed to load events.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setForm({
      title: "",
      description: "",
      location: "",
      startTime: "",
      endTime: "",
      capacity: "",
      category: "",
      department: "",
      skills: "",
      eligibility: "",
    });
  };

  const startEdit = (event: EventSummary) => {
    setEditingId(event.id);
    setForm({
      title: event.title,
      description: event.description,
      location: event.location,
      startTime: event.startTime.slice(0, 16),
      endTime: event.endTime.slice(0, 16),
      capacity: event.capacity?.toString() ?? "",
      category: event.category ?? "",
      department: event.department ?? "",
      skills: event.skills ?? "",
      eligibility: event.eligibility ?? "",
    });
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const payload = {
      title: form.title,
      description: form.description,
      location: form.location,
      startTime: form.startTime,
      endTime: form.endTime,
      capacity: form.capacity ? Number(form.capacity) : null,
      category: form.category.trim() || null,
      department: form.department.trim() || null,
      skills: form.skills.trim() || null,
      eligibility: form.eligibility.trim() || null,
    };
    try {
      if (editingId) {
        await axios.put(`/api/events/${editingId}`, payload);
      } else {
        await axios.post("/api/events", payload);
      }
      resetForm();
      await load();
    } catch (err: any) {
      setError(err.response?.data?.message ?? "Unable to save event.");
    }
  };

  const remove = async (id: number) => {
    if (!confirm("Delete this event and its registrations?")) return;
    try {
      await axios.delete(`/api/events/${id}`);
      await load();
    } catch {
      setError("Could not delete event.");
    }
  };

  return (
    <div className="grid gap-5 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-50">Manage events</h2>
          <span className="text-[11px] text-slate-400">{events.length} events published</span>
        </div>
        {loading ? (
          <div className="text-sm text-slate-300">Loading...</div>
        ) : events.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-700/80 bg-slate-900/40 px-4 py-6 text-sm text-slate-400">
            No events created yet. Use the form on the right to create the first event.
          </div>
        ) : (
          <div className="space-y-2">
            {events.map((e) => (
              <div
                key={e.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-800/80 bg-slate-900/60 px-3 py-2.5 text-xs"
              >
                <div>
                  <div className="font-semibold text-slate-100">{e.title}</div>
                  <div className="text-[11px] text-slate-400">
                    {new Date(e.startTime).toLocaleString()} • {e.location}
                  </div>
                </div>
                <div className="flex items-center gap-2 text-[11px]">
                  <button onClick={() => startEdit(e)} className="btn-ghost px-2 py-1">
                    Edit
                  </button>
                  <button onClick={() => remove(e.id)} className="btn-ghost border-red-500/40 text-red-300">
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="rounded-2xl border border-slate-800/80 bg-slate-950/70 p-4 text-xs text-slate-200">
        <h3 className="mb-2 text-sm font-semibold text-slate-50">
          {editingId ? "Edit event" : "Create new event"}
        </h3>
        <p className="mb-3 text-[11px] text-slate-400">
          Define core event details, location, and capacity. Students will see these in the public event catalog.
        </p>
        {error && <div className="mb-2 rounded-lg border border-red-500/50 bg-red-500/10 px-3 py-2 text-[11px] text-red-200">{error}</div>}
        <form onSubmit={submit} className="space-y-2.5">
          <div>
            <label className="mb-1 block text-[11px] text-slate-300">Title</label>
            <input
              className="input"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-slate-300">Description</label>
            <textarea
              className="input min-h-[70px]"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-slate-300">Location</label>
            <input
              className="input"
              value={form.location}
              onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
              required
            />
          </div>
          <div className="grid gap-2 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] text-slate-300">Start time</label>
              <input
                type="datetime-local"
                className="input"
                value={form.startTime}
                onChange={(e) => setForm((f) => ({ ...f, startTime: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-300">End time</label>
              <input
                type="datetime-local"
                className="input"
                value={form.endTime}
                onChange={(e) => setForm((f) => ({ ...f, endTime: e.target.value }))}
                required
              />
            </div>
          </div>
          <div className="grid gap-2 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] text-slate-300">Category / Event Type</label>
              <select
                className="input bg-slate-900"
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              >
                <option value="">Select Category</option>
                <option value="Technical">Technical</option>
                <option value="Workshop">Workshop</option>
                <option value="Hackathon">Hackathon</option>
                <option value="Coding">Coding Competition</option>
                <option value="Seminar">Seminar / Guest Lecture</option>
                <option value="Cultural">Cultural & Arts</option>
                <option value="Sports">Sports & Fitness</option>
                <option value="Entrepreneurship">Entrepreneurship & Startups</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-300">Target Department</label>
              <select
                className="input bg-slate-900"
                value={form.department}
                onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
              >
                <option value="All Departments">All Departments (Open)</option>
                <option value="Computer Science & Engineering">Computer Science & Engineering</option>
                <option value="Information Technology">Information Technology</option>
                <option value="Electronics & Communication">Electronics & Communication</option>
                <option value="Mechanical Engineering">Mechanical Engineering</option>
                <option value="Civil Engineering">Civil Engineering</option>
                <option value="Applied Sciences & Humanities">Applied Sciences & Humanities</option>
                <option value="Management & Business Studies">Management & Business Studies</option>
              </select>
            </div>
          </div>
          <div className="grid gap-2 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] text-slate-300">Skills / Topics (comma-separated)</label>
              <input
                className="input"
                placeholder="E.g. Python, AI, Web Dev"
                value={form.skills}
                onChange={(e) => setForm((f) => ({ ...f, skills: e.target.value }))}
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-300">Eligibility</label>
              <select
                className="input bg-slate-900"
                value={form.eligibility}
                onChange={(e) => setForm((f) => ({ ...f, eligibility: e.target.value }))}
              >
                <option value="All Semesters">All Semesters (Open)</option>
                <option value="Sem 1-4">Sem 1-4 (1st & 2nd Year)</option>
                <option value="Sem 5-8">Sem 5-8 (3rd & 4th Year)</option>
                <option value="Sem 5-6">Sem 5-6 (3rd Year)</option>
                <option value="Sem 7-8">Sem 7-8 (Final Year)</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-slate-300">Capacity (optional)</label>
            <input
              type="number"
              className="input"
              value={form.capacity}
              onChange={(e) => setForm((f) => ({ ...f, capacity: e.target.value }))}
              min={0}
            />
          </div>
          <div className="flex items-center justify-between pt-2">
            <button type="button" onClick={resetForm} className="btn-ghost px-3 py-1.5 text-[11px]">
              Reset
            </button>
            <button type="submit" className="btn-primary px-4 py-2 text-xs">
              {editingId ? "Save changes" : "Publish event"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

