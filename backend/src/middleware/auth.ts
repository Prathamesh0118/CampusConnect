import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

type Role = "STUDENT" | "ADMIN";

export interface AuthRequest extends Request {
  user?: {
    id: number;
    role: Role;
    email: string;
    name: string;
    division: string | null;
    rollNumber: string | null;
  };
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Missing token" });
  }
  const token = header.slice(7);
  try {
    const secret = process.env.JWT_SECRET || "dev-secret";
    const payload = jwt.verify(token, secret) as any;
    req.user = {
      id: payload.id,
      role: payload.role,
      email: payload.email,
      name: payload.name,
      division: payload.division ?? null,
      rollNumber: payload.rollNumber ?? null,
    };
    next();
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }
}

/**
 * Like requireAuth, but never rejects the request. If a valid bearer token
 * is present, req.user is populated (enabling personalization); otherwise
 * the request continues as anonymous. Used by endpoints such as the AI
 * recommendation feed that should work for logged-out visitors too.
 */
export function optionalAuth(req: AuthRequest, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return next();
  }
  const token = header.slice(7);
  try {
    const secret = process.env.JWT_SECRET || "dev-secret";
    const payload = jwt.verify(token, secret) as any;
    req.user = {
      id: payload.id,
      role: payload.role,
      email: payload.email,
      name: payload.name,
      division: payload.division ?? null,
      rollNumber: payload.rollNumber ?? null,
    };
  } catch {
    // Invalid/expired token: treat as anonymous rather than failing the request.
  }
  next();
}

export function requireAdmin(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ message: "Not authenticated" });
  }
  if (req.user.role !== "ADMIN") {
    return res.status(403).json({ message: "Admin only" });
  }
  next();
}

