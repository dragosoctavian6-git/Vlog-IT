import app from "./app";
import { env } from "./config/env";
import { connectDB } from "./config/db";

connectDB()
  .then(() => app.listen(env.port, () => console.log(`Server on port ${env.port}`)))
  .catch((err) => {
    console.error("DB connection failed", err);
    process.exit(1);
  });