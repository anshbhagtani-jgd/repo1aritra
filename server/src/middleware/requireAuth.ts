import type { Request, Response, NextFunction } from "express";
import { verifyToken, type Role, type TokenPayload } from "../services/auth.js";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: TokenPayload;
    }
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.aritra_token;
  if (!token) return res.status(401).json({ error: "Not signed in." });
  const payload = verifyToken(token);
  if (!payload) return res.status(401).json({ error: "Session expired. Sign in again." });
  req.user = payload;
  next();
}

export function requireRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ error: "Not signed in." });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: "You do not have access to this." });
    }
    next();
  };
}
