import jwt from "jsonwebtoken";
import QRCode from "qrcode";

const secret = () => process.env.JWT_SECRET || "dev-secret";

export interface StudentQrPayload {
  type: "student";
  userId: number;
}

export interface EventCheckinQrPayload {
  type: "event-checkin";
  eventId: number;
}

export type QrPayload = StudentQrPayload | EventCheckinQrPayload;

/**
 * Signs a JWT containing ONLY the student user id - no division,
 * rollNumber, or other sensitive profile details are exposed inside
 * the QR payload. The backend fetches full student details from the
 * database after verification.
 */
export function signStudentQrToken(userId: number) {
  return jwt.sign({ type: "student", userId }, secret(), {
    expiresIn: "30d",
  });
}

export function signEventCheckinToken(eventId: number) {
  return jwt.sign({ type: "event-checkin", eventId }, secret(), { expiresIn: "7d" });
}

export function verifyQrToken(token: string): QrPayload {
  return jwt.verify(token, secret()) as QrPayload;
}

export async function generateQrDataUrl(token: string) {
  return QRCode.toDataURL(token, { width: 256, margin: 2, color: { dark: "#0f172a", light: "#ffffff" } });
}