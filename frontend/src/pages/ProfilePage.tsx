import { FormEvent, useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";

const DEPARTMENTS = [
  "Computer Science & Engineering",
  "Information Technology",
  "Electronics & Communication",
  "Mechanical Engineering",
  "Civil Engineering",
  "Applied Sciences & Humanities",
  "Management & Business Studies",
  "General / Other",
];

const AVAILABLE_INTERESTS = [
  "Artificial Intelligence & ML",
  "Web Development",
  "Cybersecurity",
  "Cloud & DevOps",
  "Mobile App Development",
  "Data Science & Analytics",
  "Competitive Programming",
  "Robotics & IoT",
  "UI / UX Design",
  "Cultural & Arts",
  "Sports & Fitness",
  "Entrepreneurship & Startups",
];

const AVAILABLE_SKILLS = [
  "Python",
  "JavaScript",
  "React",
  "Node.js",
  "Java",
  "C / C++",
  "Machine Learning",
  "SQL / Databases",
  "Docker / Cloud",
  "UI / UX Design",
  "Public Speaking",
  "Project Management",
];

export default function ProfilePage() {
  const { user, updateProfile, refreshProfile } = useAuth();
  const [name, setName] = useState("");
  const [division, setDivision] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [department, setDepartment] = useState("");
  const [semester, setSemester] = useState<number | "">("");
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    refreshProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (user) {
      setName(user.name ?? "");
      setDivision(user.division ?? "");
      setRollNumber(user.rollNumber ?? "");
      setDepartment(user.department ?? "");
      setSemester(user.semester ?? "");
      setSelectedInterests(
        user.interests
          ? user.interests.split(",").map((s) => s.trim()).filter(Boolean)
          : []
      );
      setSelectedSkills(
        user.skills
          ? user.skills.split(",").map((s) => s.trim()).filter(Boolean)
          : []
      );
    }
  }, [user]);

  const toggleInterest = (interest: string) => {
    setSelectedInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    );
  };

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    if (!division.trim() || !rollNumber.trim()) {
      setError("Division and Roll Number are required to complete your profile.");
      return;
    }
    setSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        division: division.trim(),
        rollNumber: rollNumber.trim(),
        department: department || null,
        semester: semester ? Number(semester) : null,
        interests: selectedInterests.length > 0 ? selectedInterests.join(",") : null,
        skills: selectedSkills.length > 0 ? selectedSkills.join(",") : null,
      });
      setMessage("Profile and AI recommendation preferences updated successfully!");
    } catch (err: any) {
      setError(err.response?.data?.message ?? "Could not update profile.");
    } finally {
      setSaving(false);
    }
  };

  const profileComplete = !!user?.division && !!user?.rollNumber;
  const aiReady = !!department && (selectedInterests.length > 0 || selectedSkills.length > 0);

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-50">My Profile & Preferences</h2>
            <p className="text-xs text-slate-400">Manage your student details and AI recommendation taste profile</p>
          </div>
          <div className="flex gap-2">
            {profileComplete ? (
              <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-[11px] text-emerald-300">
                Attendance QR Ready
              </span>
            ) : (
              <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-[11px] text-amber-200">
                Incomplete QR Info
              </span>
            )}
            {aiReady && (
              <span className="rounded-full border border-campus-purple/40 bg-campus-purple/20 px-3 py-1 text-[11px] text-campus-purple-200">
                ✨ AI Tailored
              </span>
            )}
          </div>
        </div>

        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-slate-900/60 p-3 text-[11px] text-slate-400">
          <div>
            <span className="text-xs font-semibold text-slate-100">{user?.email}</span>
            <span className="ml-2 uppercase tracking-[0.18em]">({user?.role})</span>
          </div>
          <div className="text-[11px] text-slate-400">
            {selectedInterests.length} interests • {selectedSkills.length} skills selected
          </div>
        </div>

        {!profileComplete && (
          <div className="mb-4 rounded-lg border border-amber-500/50 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200">
            Please complete your profile (Division and Roll Number) before generating your attendance QR.
          </div>
        )}

        {message && <div className="mb-3 rounded-lg border border-emerald-500/50 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">{message}</div>}
        {error && <div className="mb-3 rounded-lg border border-red-500/50 bg-red-500/10 px-3 py-2 text-xs text-red-200">{error}</div>}

        <form onSubmit={onSubmit} className="space-y-5">
          {/* Section 1: Academic Identity */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">1. Student Details</h3>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Full name</label>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Division</label>
                <input className="input" placeholder="E.g. A, B, C" value={division} onChange={(e) => setDivision(e.target.value.toUpperCase())} required />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Roll Number</label>
                <input className="input" placeholder="E.g. 2023CS001" value={rollNumber} onChange={(e) => setRollNumber(e.target.value)} required />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Department</label>
                <select
                  className="input bg-slate-900"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                >
                  <option value="">Select Department</option>
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Semester / Year</label>
                <select
                  className="input bg-slate-900"
                  value={semester}
                  onChange={(e) => setSemester(e.target.value ? Number(e.target.value) : "")}
                >
                  <option value="">Select Semester</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={s}>
                      Semester {s} ({Math.ceil(s / 2)}nd Year)
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: AI Recommendation Preferences */}
          <div className="space-y-4 rounded-xl border border-campus-purple/30 bg-campus-purple/5 p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-campus-purple-200">
                  ✨ 2. AI Recommendation Preferences
                </h3>
                <p className="text-[11px] text-slate-400">
                  Select your interests and skills. Our AI engine uses these to match you with upcoming campus events.
                </p>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Interests & Focus Areas (Click to select)
              </label>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_INTERESTS.map((interest) => {
                  const isSelected = selectedInterests.includes(interest);
                  return (
                    <button
                      type="button"
                      key={interest}
                      onClick={() => toggleInterest(interest)}
                      className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-all ${
                        isSelected
                          ? "border border-campus-purple bg-campus-purple text-white shadow-sm shadow-campus-purple/50"
                          : "border border-slate-700 bg-slate-800/80 text-slate-300 hover:border-slate-500 hover:text-white"
                      }`}
                    >
                      {isSelected ? "✓ " : "+ "}
                      {interest}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Technical & Creative Skills (Click to select)
              </label>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_SKILLS.map((skill) => {
                  const isSelected = selectedSkills.includes(skill);
                  return (
                    <button
                      type="button"
                      key={skill}
                      onClick={() => toggleSkill(skill)}
                      className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-all ${
                        isSelected
                          ? "border border-sky-500 bg-sky-600 text-white shadow-sm shadow-sky-500/50"
                          : "border border-slate-700 bg-slate-800/80 text-slate-300 hover:border-slate-500 hover:text-white"
                      }`}
                    >
                      {isSelected ? "✓ " : "+ "}
                      {skill}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <button type="submit" className="btn-primary w-full py-2.5 text-sm" disabled={saving}>
            {saving ? "Saving preferences..." : "Save Profile & AI Preferences"}
          </button>
        </form>
      </div>
    </div>
  );
}