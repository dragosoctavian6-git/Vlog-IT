import { Schema, model } from "mongoose";

export interface IUser {
  name: string;
  firstName?: string;
  lastName?: string;
  phone: string;
  email: string;
  passwordHash?: string;
  password?: string;
  role: "user" | "admin";
  createdAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    // Pastram `name` pentru conturile existente si pentru afisare, iar cele
    // doua campuri permit editarea separata a prenumelui si numelui.
    firstName: { type: String, trim: true },
    lastName: { type: String, trim: true },
    phone: { type: String, default: "" },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, select: false },
    password: { type: String, select: false },
    role: { type: String, enum: ["user", "admin"], default: "user" },
  },
  { timestamps: true }
);

export const User = model<IUser>("User", userSchema);
