import { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { User } from "../models/User";

export interface AuthenticatedUser {
  id: string;
  role: "user" | "admin";
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export const requireAuth: RequestHandler = async (req, res, next) => {
  const cookieToken = req.cookies?.["vlog-it-token"];
  const bearerToken = req.headers.authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  const token = cookieToken || bearerToken;
  if (!token) {
    return res.status(401).json({ message: "Neautentificat" });
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    const id =
      typeof payload === "string"
        ? undefined
        : typeof payload.id === "string"
          ? payload.id
          : typeof payload.sub === "string"
            ? payload.sub
            : undefined;
    if (!id) {
      return res.status(401).json({ message: "Token invalid sau expirat" });
    }

    const user = await User.findById(id).select("role");
    if (!user) {
      return res.status(401).json({ message: "Sesiunea nu mai este valida." });
    }

    req.user = { id: user._id.toString(), role: user.role };
    next();
  } catch (error) {
    if (!(error instanceof jwt.JsonWebTokenError)) return next(error);
    return res.status(401).json({ message: "Token invalid sau expirat" });
  }
};