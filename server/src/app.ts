import express, { ErrorRequestHandler } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes";
import vlogRoutes from "./routes/vlog.routes";
import tagRoutes from "./routes/tag.routes";
import { UPLOAD_DIR } from "./middleware/upload";
import forgotRoutes from "./routes/forgot.routes";

const app = express();
const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  console.error(error);
  const status = typeof error.status === "number" ? error.status : 500;
  res.status(status).json({
    message: status === 500 ? "A aparut o eroare pe server." : error.message,
  });
};

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());
app.use("/uploads", express.static(UPLOAD_DIR));
app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/auth/forgot-password", forgotRoutes);
app.use("/api/vlogs", vlogRoutes);
app.use("/api/tags", tagRoutes);
app.use(errorHandler);

export default app;