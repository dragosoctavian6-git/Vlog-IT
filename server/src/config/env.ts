import dotenv from "dotenv";
dotenv.config();

const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
const jwtSecret = process.env.JWT_SECRET;

if (!mongoUri) {
  throw new Error("Lipseste variabila de mediu MONGODB_URI.");
}

if (!jwtSecret) {
  throw new Error("Lipseste variabila de mediu JWT_SECRET.");
}

export const env = {
  port: Number(process.env.PORT) || 5000,
  mongoUri,
  jwtSecret,
};