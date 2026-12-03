import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {User} from "../models/User";

const RESET_SECRET = process.env.RESET_SECRET || process.env.JWT_SECRET || "dev-secret";

export const verifyPhone = async (req: Request, res: Response) => {
  try {
    const { phone } = req.body as { phone?: string };
    if (!phone) {
      return res.status(400).json({ message: "Numărul de telefon este obligatoriu." });
    }

    const user = await User.findOne({ phone });
    if (!user) {
      return res.status(404).json({ message: "Nu există niciun cont cu acest număr de telefon." });
    }

    const resetToken = jwt.sign(
      { id: String(user._id), purpose: "password-reset" },
      RESET_SECRET,
      { expiresIn: "10m" }
    );
    return res.json({ resetToken });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Eroare de server." });
  }
};

export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { resetToken, password, confirmPassword } = req.body as {
      resetToken?: string;
      password?: string;
      confirmPassword?: string;
    };

    if (!resetToken || !password || !confirmPassword) {
      return res.status(400).json({ message: "Date lipsă." });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Parolele nu coincid." });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Parola trebuie să aibă minim 6 caractere." });
    }

    let payload: jwt.JwtPayload;
    try {
      payload = jwt.verify(resetToken, RESET_SECRET) as jwt.JwtPayload;
    } catch {
      return res.status(401).json({ message: "Sesiunea de resetare a expirat. Reia procesul." });
    }
    if (payload.purpose !== "password-reset") {
      return res.status(401).json({ message: "Token invalid." });
    }

    const user = await User.findById(payload.id);
    if (!user) {
      return res.status(404).json({ message: "Utilizatorul nu a fost găsit." });
    }

    user.password = await bcrypt.hash(password, 10);
    await user.save();

    return res.json({ message: "Parola a fost actualizată." });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Eroare de server." });
  }
};