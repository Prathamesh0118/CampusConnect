"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
function getPrisma(req) {
    return req.prisma;
}
function toPublicUser(user) {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        division: user.division ?? null,
        rollNumber: user.rollNumber ?? null,
        department: user.department ?? null,
        semester: user.semester ?? null,
        interests: user.interests ?? null,
        skills: user.skills ?? null,
    };
}
router.post("/register", async (req, res) => {
    const prisma = getPrisma(req);
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
        return res.status(400).json({ message: "Missing fields" });
    }
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
        return res.status(409).json({ message: "Email already registered" });
    }
    const hashed = await bcryptjs_1.default.hash(password, 10);
    const userCount = await prisma.user.count();
    const role = userCount === 0 ? "ADMIN" : "STUDENT";
    const user = await prisma.user.create({
        data: { name, email, password: hashed, role },
    });
    const token = signToken(user);
    return res.json({ token, user: toPublicUser(user) });
});
router.post("/login", async (req, res) => {
    const prisma = getPrisma(req);
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ message: "Missing fields" });
    }
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
    }
    const ok = await bcryptjs_1.default.compare(password, user.password);
    if (!ok) {
        return res.status(401).json({ message: "Invalid credentials" });
    }
    const token = signToken(user);
    return res.json({ token, user: toPublicUser(user) });
});
router.get("/profile", auth_1.requireAuth, async (req, res) => {
    const prisma = getPrisma(req);
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }
    return res.json({ user: toPublicUser(user) });
});
router.put("/profile", auth_1.requireAuth, async (req, res) => {
    const prisma = getPrisma(req);
    const { name, division, rollNumber, department, semester, interests, skills } = req.body;
    if (division !== undefined && (typeof division !== "string" || division.trim() === "")) {
        return res.status(400).json({ message: "Division is required" });
    }
    if (rollNumber !== undefined && (typeof rollNumber !== "string" || rollNumber.trim() === "")) {
        return res.status(400).json({ message: "Roll Number is required" });
    }
    const data = {};
    if (typeof name === "string" && name.trim() !== "")
        data.name = name.trim();
    if (typeof division === "string")
        data.division = division.trim().toUpperCase();
    if (typeof rollNumber === "string")
        data.rollNumber = rollNumber.trim();
    if (department !== undefined)
        data.department = typeof department === "string" ? department.trim() : null;
    if (semester !== undefined)
        data.semester = typeof semester === "number" ? semester : semester ? Number(semester) : null;
    if (interests !== undefined)
        data.interests = typeof interests === "string" ? interests.trim() : null;
    if (skills !== undefined)
        data.skills = typeof skills === "string" ? skills.trim() : null;
    if (data.rollNumber) {
        const existing = await prisma.user.findFirst({
            where: { rollNumber: data.rollNumber, NOT: { id: req.user.id } },
        });
        if (existing) {
            return res.status(409).json({ message: "Roll Number already in use" });
        }
    }
    try {
        const user = await prisma.user.update({
            where: { id: req.user.id },
            data,
        });
        return res.json({ user: toPublicUser(user), message: "Profile updated successfully" });
    }
    catch {
        return res.status(400).json({ message: "Could not update profile" });
    }
});
function signToken(user) {
    const secret = process.env.JWT_SECRET || "dev-secret";
    return jsonwebtoken_1.default.sign({
        id: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
        division: user.division ?? null,
        rollNumber: user.rollNumber ?? null,
    }, secret, { expiresIn: "7d" });
}
exports.default = router;
