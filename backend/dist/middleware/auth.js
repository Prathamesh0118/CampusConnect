"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAuth = requireAuth;
exports.optionalAuth = optionalAuth;
exports.requireAdmin = requireAdmin;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
function requireAuth(req, res, next) {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Missing token" });
    }
    const token = header.slice(7);
    try {
        const secret = process.env.JWT_SECRET || "dev-secret";
        const payload = jsonwebtoken_1.default.verify(token, secret);
        req.user = {
            id: payload.id,
            role: payload.role,
            email: payload.email,
            name: payload.name,
            division: payload.division ?? null,
            rollNumber: payload.rollNumber ?? null,
        };
        next();
    }
    catch {
        return res.status(401).json({ message: "Invalid token" });
    }
}
/**
 * Like requireAuth, but never rejects the request. If a valid bearer token
 * is present, req.user is populated (enabling personalization); otherwise
 * the request continues as anonymous. Used by endpoints such as the AI
 * recommendation feed that should work for logged-out visitors too.
 */
function optionalAuth(req, _res, next) {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
        return next();
    }
    const token = header.slice(7);
    try {
        const secret = process.env.JWT_SECRET || "dev-secret";
        const payload = jsonwebtoken_1.default.verify(token, secret);
        req.user = {
            id: payload.id,
            role: payload.role,
            email: payload.email,
            name: payload.name,
            division: payload.division ?? null,
            rollNumber: payload.rollNumber ?? null,
        };
    }
    catch {
        // Invalid/expired token: treat as anonymous rather than failing the request.
    }
    next();
}
function requireAdmin(req, res, next) {
    if (!req.user) {
        return res.status(401).json({ message: "Not authenticated" });
    }
    if (req.user.role !== "ADMIN") {
        return res.status(403).json({ message: "Admin only" });
    }
    next();
}
