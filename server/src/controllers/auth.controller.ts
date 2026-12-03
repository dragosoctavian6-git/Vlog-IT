import { CookieOptions, Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt, { SignOptions } from "jsonwebtoken";
import { User } from "../models/User";
import { env } from "../config/env";

export const COOKIE_NAME = "vlog-it-token";

const baseCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
};

function setAuthCookie(res: Response, token: string) {
  res.cookie(COOKIE_NAME, token, {
    ...baseCookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

function createToken(id: string, role: "user" | "admin") {
  return jwt.sign({ id, role }, env.jwtSecret, { expiresIn: "7d" } as SignOptions);
}

function publicUser(user: InstanceType<typeof User>) {
  return {
    id: user._id,
    name: user.name,
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone,
    email: user.email,
    role: user.role,
  };
}

export async function register(req: Request, res: Response) {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const phone = typeof req.body.phone === "string" ? req.body.phone.trim() : "";
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const { password, confirmPassword } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Toate câmpurile sunt obligatorii" });
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ message: "Email invalid" });
    }

    if (phone && !/^\+?[0-9\s-]{9,15}$/.test(phone)) {
      return res.status(400).json({ message: "Număr de telefon invalid" });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: "Parola trebuie să aibă minim 8 caractere" });
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ message: "Parolele nu coincid" });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(409).json({ message: "Email-ul este deja folosit" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, phone: phone || "", email, passwordHash });

    setAuthCookie(res, createToken(user._id.toString(), user.role));

    return res.status(201).json({
      user: publicUser(user),
      message: "Cont creat cu succes",
    });
  } catch (err: any) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "Email-ul este deja folosit" });
    }
    console.error(err);
    return res.status(500).json({ message: "Eroare de server" });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email și parola sunt obligatorii" });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+passwordHash +password");

    const passwordHash = user?.passwordHash || user?.password;
    if (!user || !passwordHash || !(await bcrypt.compare(password, passwordHash))) {
      return res.status(401).json({ message: "Email sau parolă incorectă" });
    }

    setAuthCookie(res, createToken(user._id.toString(), user.role));

    return res.status(200).json({ user: publicUser(user) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Eroare de server" });
  }
}

export function logout(_req: Request, res: Response) {
  res.clearCookie(COOKIE_NAME, baseCookieOptions);
  return res.status(200).json({ message: "Deconectat" });
}

export async function getCurrentUser(req: Request, res: Response) {
  try {
    const user = await User.findById(req.user?.id);
    if (!user) {
      return res.status(404).json({ message: "Utilizatorul nu a fost gasit" });
    }

    return res.status(200).json({
      user: publicUser(user),
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Eroare de server" });
  }
}

export async function updateCurrentUser(req: Request, res: Response) {
  try {
    const firstName = typeof req.body.firstName === "string" ? req.body.firstName.trim() : "";
    const lastName = typeof req.body.lastName === "string" ? req.body.lastName.trim() : "";
    const hasFullName = typeof req.body.name === "string";
    const name = hasFullName
      ? req.body.name.trim()
      : `${firstName} ${lastName}`.trim();
    const phone = typeof req.body.phone === "string" ? req.body.phone.trim() : undefined;

    if (!name || (!hasFullName && (!firstName || !lastName))) {
      return res.status(400).json({
        message: hasFullName ? "Numele este obligatoriu" : "Numele si prenumele sunt obligatorii",
      });
    }

    if (name.length > 160 || firstName.length > 80 || lastName.length > 80) {
      return res.status(400).json({ message: "Numele poate avea cel mult 160 de caractere" });
    }

    if (phone !== undefined && !/^\+?[0-9\s-]{9,15}$/.test(phone)) {
      return res.status(400).json({ message: "Număr de telefon invalid" });
    }

    const user = await User.findByIdAndUpdate(
      req.user?.id,
      {
        name,
        ...(firstName && lastName ? { firstName, lastName } : {}),
        ...(phone !== undefined ? { phone } : {}),
      },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ message: "Utilizatorul nu a fost gasit" });
    }

    return res.status(200).json({ user: publicUser(user) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Eroare de server" });
  }
}