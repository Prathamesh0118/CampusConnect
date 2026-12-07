"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.signStudentQrToken = signStudentQrToken;
exports.signEventCheckinToken = signEventCheckinToken;
exports.verifyQrToken = verifyQrToken;
exports.generateQrDataUrl = generateQrDataUrl;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const qrcode_1 = __importDefault(require("qrcode"));
const secret = () => process.env.JWT_SECRET || "dev-secret";
/**
 * Signs a JWT containing ONLY the student user id - no division,
 * rollNumber, or other sensitive profile details are exposed inside
 * the QR payload. The backend fetches full student details from the
 * database after verification.
 */
function signStudentQrToken(userId) {
    return jsonwebtoken_1.default.sign({ type: "student", userId }, secret(), {
        expiresIn: "30d",
    });
}
function signEventCheckinToken(eventId) {
    return jsonwebtoken_1.default.sign({ type: "event-checkin", eventId }, secret(), { expiresIn: "7d" });
}
function verifyQrToken(token) {
    return jsonwebtoken_1.default.verify(token, secret());
}
async function generateQrDataUrl(token) {
    return qrcode_1.default.toDataURL(token, { width: 256, margin: 2, color: { dark: "#0f172a", light: "#ffffff" } });
}
