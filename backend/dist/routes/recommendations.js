"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
function getPrisma(req) {
    return req.prisma;
}
/** Split comma-separated strings or phrases into normalized lowercase tokens. */
function parseTokens(text) {
    if (!text)
        return [];
    return text
        .toLowerCase()
        .split(/[,/|;\n]+/)
        .map((t) => t.trim())
        .filter((t) => t.length > 0);
}
const STOPWORDS = new Set([
    "and", "the", "for", "with", "from", "into", "over", "after", "all", "any", "our", "you", "a", "an", "in", "of", "to"
]);
const ACRONYM_MAP = {
    ai: ["artificial intelligence", "ai"],
    ml: ["machine learning", "ml"],
    iot: ["internet of things", "iot", "embedded"],
    python: ["python"],
    web: ["web", "full stack", "fullstack", "react", "frontend", "backend", "javascript"],
    react: ["react"],
    node: ["node", "nodejs"],
    robotics: ["robotics", "robot", "embedded", "arduino"],
    cultural: ["cultural", "arts", "fest", "music", "dance", "band"],
    sports: ["sports", "fitness", "football", "cricket", "tournament"],
};
function getWords(text) {
    if (!text)
        return [];
    return text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .split(/\s+/)
        .filter((w) => w.length > 1 && !STOPWORDS.has(w));
}
function matchesTag(tag, eventText) {
    const tagLower = tag.toLowerCase().trim();
    const textLower = eventText.toLowerCase();
    // 1. Direct whole substring match
    if (textLower.includes(tagLower))
        return true;
    // 2. Keyword & Acronym match
    const tagWords = getWords(tag);
    const textWords = new Set(getWords(eventText));
    for (const w of tagWords) {
        if (textWords.has(w))
            return true;
        if (ACRONYM_MAP[w]) {
            for (const synonym of ACRONYM_MAP[w]) {
                if (textLower.includes(synonym) || textWords.has(synonym))
                    return true;
            }
        }
    }
    return false;
}
function findMatches(userTags, eventTexts) {
    const combined = eventTexts.filter(Boolean).join(" ");
    const matched = [];
    for (const tag of userTags) {
        if (matchesTag(tag, combined)) {
            matched.push(tag);
        }
    }
    return matched;
}
/** Check if student's semester matches the event eligibility. */
function checkEligibility(studentSemester, eligibility) {
    if (!eligibility || eligibility.trim() === "" || /all/i.test(eligibility)) {
        return true; // open to all semesters
    }
    if (!studentSemester)
        return true; // student semester not set, assume eligible
    const eligLower = eligibility.toLowerCase();
    // Check range patterns like "1-4", "sem 1-4", "1 to 4"
    const rangeMatch = eligLower.match(/(\d+)\s*(?:-|to)\s*(\d+)/);
    if (rangeMatch) {
        const minSem = parseInt(rangeMatch[1], 10);
        const maxSem = parseInt(rangeMatch[2], 10);
        return studentSemester >= minSem && studentSemester <= maxSem;
    }
    // Check specific semester mention, e.g. "semester 6" or "sem 6"
    const singleMatch = eligLower.match(/\b(\d+)\b/);
    if (singleMatch) {
        return studentSemester === parseInt(singleMatch[1], 10);
    }
    return true;
}
/**
 * AI-Based Recommendation Scoring Algorithm
 *
 * Evaluates upcoming events against a student's profile & attendance history:
 *   - Interest match with event category/topics: +30
 *   - Skills match with event skills/topics:     +25
 *   - Department match:                          +20
 *   - Semester/eligibility match:                +15
 *   - Past attendance/registration similarity:   +10
 *   - Popularity & upcoming recency:             +5
 */
function calculateScore(event, student, pastHistory, maxRegistrations, now) {
    const reasons = [];
    let score = 0;
    // 1. Cold start / Anonymous visitor handling
    if (!student) {
        const popRatio = maxRegistrations > 0 ? event.registrations.length / maxRegistrations : 0;
        const daysUntil = Math.max(0, (event.startTime.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        const recencyRatio = Math.max(0, 1 - daysUntil / 14);
        score = Math.round(popRatio * 60 + recencyRatio * 40);
        return {
            score: Math.min(100, Math.max(10, score)),
            reasons: ["Popular campus event", "Happening soon"],
            primaryReason: popRatio > 0.5 ? "Popular among campus students" : "Upcoming campus event",
        };
    }
    const userInterests = parseTokens(student.interests);
    const userSkills = parseTokens(student.skills);
    const eventTexts = [event.category, event.skills, event.title, event.description];
    // A. Interests matching (+30 pts max)
    const matchedInterests = findMatches(userInterests, eventTexts);
    if (matchedInterests.length > 0) {
        const interestPoints = matchedInterests.length > 1 || findMatches(userInterests, [event.category]).length > 0 ? 30 : 25;
        score += interestPoints;
        const topInterests = matchedInterests.slice(0, 2).join(" & ");
        reasons.push(`Matches your interest in ${topInterests}`);
    }
    // B. Skills matching (+25 pts max)
    const matchedSkills = findMatches(userSkills, [event.skills, event.title, event.description]);
    if (matchedSkills.length > 0) {
        const skillPoints = matchedSkills.length > 1 ? 25 : 20;
        score += skillPoints;
        const topSkills = matchedSkills.slice(0, 2).join(", ");
        reasons.push(`Matches your skill in ${topSkills}`);
    }
    // C. Department matching (+20 pts max)
    if (student.department && student.department.trim() !== "") {
        const sDept = student.department.toLowerCase();
        const eDept = (event.department || "").toLowerCase();
        if (eDept && (eDept.includes(sDept) || sDept.includes(eDept))) {
            score += 20;
            reasons.push(`Organized for ${student.department}`);
        }
        else if (!eDept || eDept.includes("all") || eDept.includes("open")) {
            score += 15; // Open to all departments
            reasons.push("Open to all departments");
        }
    }
    else if (!event.department || /all|open/i.test(event.department)) {
        score += 15;
    }
    // D. Semester / Eligibility matching (+15 pts max)
    const isEligible = checkEligibility(student.semester, event.eligibility);
    if (isEligible) {
        if (student.semester && event.eligibility && !/all|open/i.test(event.eligibility)) {
            score += 15; // specifically targeted for this semester
            reasons.push(`Eligible for Semester ${student.semester}`);
        }
        else {
            score += 12; // eligible for all semesters
        }
    }
    // E. Past attendance & registration similarity (+10 pts max)
    if (pastHistory.length > 0) {
        let historyPoints = 0;
        let attendedMatch = false;
        for (const h of pastHistory) {
            const pastCat = parseTokens(h.event.category);
            const pastSkills = parseTokens(h.event.skills);
            const catOverlap = pastCat.length > 0 && findMatches(pastCat, [event.category, event.title]).length > 0;
            const skillOverlap = pastSkills.length > 0 && findMatches(pastSkills, [event.skills, event.title]).length > 0;
            if (catOverlap || skillOverlap) {
                if (h.attended) {
                    historyPoints = 10;
                    attendedMatch = true;
                    break; // attended event match is the highest signal
                }
                else {
                    historyPoints = Math.max(historyPoints, 6);
                }
            }
        }
        if (historyPoints > 0) {
            score += historyPoints;
            reasons.push(attendedMatch ? "Similar to events you attended" : "Similar to events you registered for");
        }
    }
    // F. Popularity and Recency boost (+5 pts max)
    const popRatio = maxRegistrations > 0 ? event.registrations.length / maxRegistrations : 0;
    const daysUntil = Math.max(0, (event.startTime.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    const recencyRatio = Math.max(0, 1 - daysUntil / 14);
    const popRecencyPoints = Math.round(popRatio * 3 + recencyRatio * 2);
    score += popRecencyPoints;
    if (event.registrations.length >= 3) {
        reasons.push("Popular among students");
    }
    // Cold-start fallback if student has not filled interests/skills/history yet
    const hasProfileData = userInterests.length > 0 || userSkills.length > 0 || !!student.department || pastHistory.length > 0;
    if (!hasProfileData) {
        // Provide a graceful fallback score based on popularity, recency, and open eligibility
        score = Math.round(popRatio * 45 + recencyRatio * 35 + (isEligible ? 20 : 0));
        reasons.push("Trending campus event");
    }
    // Build the concise primary human-readable reason
    let primaryReason = "Recommended for you";
    if (matchedInterests.length > 0 && student.department && reasons.some((r) => r.includes("Organized for"))) {
        primaryReason = `Matches your interest in ${matchedInterests[0]} & your department`;
    }
    else if (matchedInterests.length > 0 && matchedSkills.length > 0) {
        primaryReason = `Matches your interest in ${matchedInterests[0]} & skills`;
    }
    else if (matchedInterests.length > 0) {
        primaryReason = `Matches your interest in ${matchedInterests[0]}`;
    }
    else if (matchedSkills.length > 0) {
        primaryReason = `Matches your skill in ${matchedSkills[0]}`;
    }
    else if (reasons.some((r) => r.includes("Similar to events you attended"))) {
        primaryReason = "Similar to events you attended";
    }
    else if (reasons.some((r) => r.includes("Organized for"))) {
        primaryReason = `Relevant to your department (${student.department})`;
    }
    else if (event.registrations.length >= 3) {
        primaryReason = "Popular among students";
    }
    else if (!hasProfileData) {
        primaryReason = "Popular upcoming event on campus";
    }
    return {
        score: Math.min(100, Math.max(15, score)),
        reasons,
        primaryReason,
    };
}
// GET /api/recommendations - Personalized AI recommendations feed
router.get("/", auth_1.optionalAuth, async (req, res) => {
    const prisma = getPrisma(req);
    const now = new Date();
    const limit = Math.min(Number(req.query.limit) || 6, 20);
    // 1. Fetch upcoming active events
    const upcomingEvents = (await prisma.event.findMany({
        where: { startTime: { gte: now } },
        orderBy: { startTime: "asc" },
        include: {
            organizer: { select: { id: true, name: true } },
            registrations: true,
        },
    }));
    if (upcomingEvents.length === 0) {
        return res.json({ recommendations: [], basedOnHistory: false, totalUpcoming: 0 });
    }
    // 2. Load authenticated student's full profile and registration/attendance history
    let student = null;
    const registeredEventIds = new Set();
    const pastHistory = [];
    if (req.user) {
        student = await prisma.user.findUnique({ where: { id: req.user.id } });
        const registrations = await prisma.registration.findMany({
            where: { userId: req.user.id },
            include: { event: true },
        });
        for (const reg of registrations) {
            registeredEventIds.add(reg.eventId);
            pastHistory.push({
                event: reg.event,
                attended: reg.attended,
            });
        }
    }
    const maxRegistrations = Math.max(1, ...upcomingEvents.map((e) => e.registrations.length));
    // 3. Filter out already registered events & score every candidate event
    const eligibleEvents = upcomingEvents.filter((event) => !registeredEventIds.has(event.id));
    const scoredRecommendations = eligibleEvents
        .map((event) => {
        const breakdown = calculateScore(event, student, pastHistory, maxRegistrations, now);
        return {
            event,
            score: breakdown.score,
            reason: breakdown.primaryReason,
            reasons: breakdown.reasons,
        };
    })
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);
    const hasPersonalization = !!student && (!!student.interests ||
        !!student.skills ||
        !!student.department ||
        pastHistory.length > 0);
    return res.json({
        basedOnHistory: hasPersonalization,
        studentProfileComplete: !!(student?.department && (student?.interests || student?.skills)),
        recommendations: scoredRecommendations.map(({ event, score, reason, reasons }) => ({
            id: event.id,
            title: event.title,
            description: event.description,
            location: event.location,
            startTime: event.startTime,
            endTime: event.endTime,
            capacity: event.capacity,
            category: event.category,
            department: event.department,
            skills: event.skills,
            eligibility: event.eligibility,
            organizer: event.organizer,
            registrationCount: event.registrations.length,
            score,
            matchPercentage: score,
            reason,
            reasons,
        })),
    });
});
// GET /api/recommendations/similar/:eventId - Content-based "Similar Events"
router.get("/similar/:eventId", async (req, res) => {
    const prisma = getPrisma(req);
    const eventId = Number(req.params.eventId);
    const limit = Math.min(Number(req.query.limit) || 4, 10);
    const target = await prisma.event.findUnique({ where: { id: eventId } });
    if (!target) {
        return res.status(404).json({ message: "Event not found" });
    }
    const others = (await prisma.event.findMany({
        where: { id: { not: eventId } },
        include: {
            organizer: { select: { id: true, name: true } },
            registrations: true,
        },
    }));
    const scored = others
        .map((candidate) => {
        let simScore = 0;
        const cCategories = parseTokens(candidate.category);
        const cSkills = parseTokens(candidate.skills);
        if (target.category && candidate.category && target.category === candidate.category)
            simScore += 45;
        if (findMatches(cSkills, [target.skills, target.title]).length > 0)
            simScore += 35;
        if (target.department && candidate.department && target.department === candidate.department)
            simScore += 10;
        if (findMatches(getWords(candidate.title), [target.title, target.description]).length > 0)
            simScore += 10;
        return {
            candidate,
            similarity: Math.min(100, simScore),
        };
    })
        .filter((entry) => entry.similarity > 0)
        .sort((a, b) => b.similarity - a.similarity)
        .slice(0, limit);
    res.json({
        similar: scored.map(({ candidate, similarity }) => ({
            id: candidate.id,
            title: candidate.title,
            description: candidate.description,
            location: candidate.location,
            startTime: candidate.startTime,
            endTime: candidate.endTime,
            capacity: candidate.capacity,
            category: candidate.category,
            department: candidate.department,
            skills: candidate.skills,
            eligibility: candidate.eligibility,
            organizer: candidate.organizer,
            registrationCount: candidate.registrations.length,
            similarity: Math.round(similarity) / 100,
            matchPercentage: similarity,
        })),
    });
});
exports.default = router;
