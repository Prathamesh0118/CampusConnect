"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const qrToken_1 = require("../utils/qrToken");
const router = (0, express_1.Router)();
function getPrisma(req) {
    return req.prisma;
}
async function markAttendance(prisma, registrationId, eventId) {
    const registration = await prisma.registration.findFirst({
        where: { id: registrationId, eventId },
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    division: true,
                    rollNumber: true,
                },
            },
            event: { select: { id: true, title: true } },
        },
    });
    if (!registration) {
        return { status: 404, body: { message: "Registration not found" } };
    }
    if (registration.attended) {
        return {
            status: 409,
            body: {
                message: "Already Checked In",
                registration: {
                    id: registration.id,
                    attended: registration.attended,
                    createdAt: registration.createdAt,
                    user: registration.user,
                    event: registration.event,
                },
            },
        };
    }
    const updated = await prisma.registration.update({
        where: { id: registrationId },
        data: { attended: true },
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    division: true,
                    rollNumber: true,
                },
            },
            event: { select: { id: true, title: true } },
        },
    });
    return {
        status: 200,
        body: {
            message: "Attendance marked",
            registration: {
                id: updated.id,
                attended: updated.attended,
                createdAt: updated.createdAt,
                user: updated.user,
                event: updated.event,
            },
        },
    };
}
function profileComplete(user) {
    return !!user.division && !!user.rollNumber;
}
const userSelect = {
    id: true,
    name: true,
    email: true,
    role: true,
    division: true,
    rollNumber: true,
};
router.get("/", async (req, res) => {
    const prisma = getPrisma(req);
    const events = await prisma.event.findMany({
        orderBy: { startTime: "asc" },
        include: {
            organizer: { select: { id: true, name: true } },
            registrations: true,
        },
    });
    res.json(events);
});
// Student QR: only STUDENT role and only after profile completion
// Must be defined BEFORE /:id routes so Express doesn't match "my-qr" as an id
router.get("/my-qr", auth_1.requireAuth, async (req, res) => {
    const prisma = getPrisma(req);
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }
    if (user.role !== "STUDENT") {
        return res.status(403).json({ message: "Only students can generate attendance QR codes" });
    }
    if (!profileComplete(user)) {
        return res.status(400).json({
            message: "Please complete your profile (Division and Roll Number) before generating your attendance QR.",
        });
    }
    const token = (0, qrToken_1.signStudentQrToken)(user.id);
    const qrDataUrl = await (0, qrToken_1.generateQrDataUrl)(token);
    res.json({ qrDataUrl, userId: user.id });
});
router.get("/:id", async (req, res) => {
    const prisma = getPrisma(req);
    const id = Number(req.params.id);
    const event = await prisma.event.findUnique({
        where: { id },
        include: {
            organizer: { select: { id: true, name: true } },
            registrations: {
                include: { user: { select: userSelect } },
            },
        },
    });
    if (!event) {
        return res.status(404).json({ message: "Event not found" });
    }
    res.json(event);
});
router.post("/", auth_1.requireAuth, auth_1.requireAdmin, async (req, res) => {
    const prisma = getPrisma(req);
    const { title, description, location, startTime, endTime, capacity, category, department, skills, eligibility } = req.body;
    if (!title || !description || !location || !startTime || !endTime) {
        return res.status(400).json({ message: "Missing fields" });
    }
    const event = await prisma.event.create({
        data: {
            title,
            description,
            location,
            startTime: new Date(startTime),
            endTime: new Date(endTime),
            capacity: capacity ? Number(capacity) : null,
            category: typeof category === "string" ? category.trim() : null,
            department: typeof department === "string" ? department.trim() : null,
            skills: typeof skills === "string" ? skills.trim() : null,
            eligibility: typeof eligibility === "string" ? eligibility.trim() : null,
            organizerId: req.user.id,
        },
    });
    res.status(201).json(event);
});
router.put("/:id", auth_1.requireAuth, auth_1.requireAdmin, async (req, res) => {
    const prisma = getPrisma(req);
    const id = Number(req.params.id);
    const { title, description, location, startTime, endTime, capacity, category, department, skills, eligibility } = req.body;
    try {
        const event = await prisma.event.update({
            where: { id },
            data: {
                title,
                description,
                location,
                startTime: startTime ? new Date(startTime) : undefined,
                endTime: endTime ? new Date(endTime) : undefined,
                capacity: capacity !== undefined ? (capacity ? Number(capacity) : null) : undefined,
                category: category !== undefined ? (category ? category.trim() : null) : undefined,
                department: department !== undefined ? (department ? department.trim() : null) : undefined,
                skills: skills !== undefined ? (skills ? skills.trim() : null) : undefined,
                eligibility: eligibility !== undefined ? (eligibility ? eligibility.trim() : null) : undefined,
            },
        });
        res.json(event);
    }
    catch {
        res.status(404).json({ message: "Event not found" });
    }
});
router.delete("/:id", auth_1.requireAuth, auth_1.requireAdmin, async (req, res) => {
    const prisma = getPrisma(req);
    const id = Number(req.params.id);
    try {
        await prisma.registration.deleteMany({ where: { eventId: id } });
        await prisma.event.delete({ where: { id } });
        res.status(204).send();
    }
    catch {
        res.status(404).json({ message: "Event not found" });
    }
});
router.post("/:id/register", auth_1.requireAuth, async (req, res) => {
    const prisma = getPrisma(req);
    const eventId = Number(req.params.id);
    const existing = await prisma.registration.findFirst({
        where: { eventId, userId: req.user.id },
    });
    if (existing) {
        return res.status(409).json({ message: "Already registered" });
    }
    const registration = await prisma.registration.create({
        data: {
            eventId,
            userId: req.user.id,
        },
    });
    console.log(`Registration confirmed for user ${req.user.email} to event ${eventId}`);
    res.status(201).json(registration);
});
router.get("/:id/checkin-qr", auth_1.requireAuth, auth_1.requireAdmin, async (req, res) => {
    const prisma = getPrisma(req);
    const eventId = Number(req.params.id);
    const event = await prisma.event.findUnique({ where: { id: eventId } });
    if (!event) {
        return res.status(404).json({ message: "Event not found" });
    }
    const token = (0, qrToken_1.signEventCheckinToken)(eventId);
    const qrDataUrl = await (0, qrToken_1.generateQrDataUrl)(token);
    res.json({ qrDataUrl, eventId });
});
// Admin-only QR scanner
router.post("/attendance/scan", auth_1.requireAuth, auth_1.requireAdmin, async (req, res) => {
    const prisma = getPrisma(req);
    const { token, eventId } = req.body;
    if (!token || typeof token !== "string") {
        return res.status(400).json({ message: "QR token required" });
    }
    let payload;
    try {
        payload = (0, qrToken_1.verifyQrToken)(token);
    }
    catch {
        return res.status(401).json({ message: "Invalid or expired QR code" });
    }
    if (payload.type === "student") {
        // Only admins can scan student QR codes (requireAdmin above)
        const student = await prisma.user.findUnique({
            where: { id: payload.userId },
            select: userSelect,
        });
        if (!student || student.role !== "STUDENT") {
            return res.status(404).json({ message: "Student not found" });
        }
        if (!student.division || !student.rollNumber) {
            return res.status(400).json({
                message: "Student profile incomplete (Division and Roll Number required)",
                student,
            });
        }
        // If eventId is provided, mark attendance for that specific event.
        // Otherwise scan is profile-only and returns student details without marking.
        if (eventId) {
            const registration = await prisma.registration.findFirst({
                where: { eventId: Number(eventId), userId: student.id },
                include: { event: { select: { id: true, title: true } } },
            });
            if (!registration) {
                return res.status(404).json({
                    message: "Student is not registered for this event",
                    student,
                });
            }
            const result = await markAttendance(prisma, registration.id, registration.eventId);
            return res.status(result.status).json({
                ...result.body,
                student,
                event: registration.event,
            });
        }
        // No eventId: return student details only (e.g., profile lookup scan)
        return res.json({ student });
    }
    if (payload.type === "event-checkin") {
        const registration = await prisma.registration.findFirst({
            where: { eventId: payload.eventId, userId: req.user.id },
        });
        if (!registration) {
            return res.status(404).json({ message: "You are not registered for this event" });
        }
        const result = await markAttendance(prisma, registration.id, payload.eventId);
        return res.status(result.status).json(result.body);
    }
    return res.status(400).json({ message: "Unknown QR code type" });
});
router.post("/:eventId/attendance/:registrationId", auth_1.requireAuth, auth_1.requireAdmin, async (req, res) => {
    const prisma = getPrisma(req);
    const eventId = Number(req.params.eventId);
    const registrationId = Number(req.params.registrationId);
    const result = await markAttendance(prisma, registrationId, eventId);
    return res.status(result.status).json(result.body);
});
router.get("/:id/registrations", auth_1.requireAuth, auth_1.requireAdmin, async (req, res) => {
    const prisma = getPrisma(req);
    const eventId = Number(req.params.id);
    const regs = await prisma.registration.findMany({
        where: { eventId },
        include: { user: { select: userSelect } },
        orderBy: { createdAt: "asc" },
    });
    res.json(regs);
});
exports.default = router;
