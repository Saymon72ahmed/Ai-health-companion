import express from "express";
import cors from "cors";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { env } from "./src/config/env.js";
import { errorHandler } from "./src/middleware/error.js";
import limiter from "./src/middleware/limiter.js";

// routes
import authRoutes from "./src/routes/auth.routes.js";
import usersRoutes from "./src/routes/users.routes.js";
import healthRoutes from "./src/routes/health.routes.js";
import aiRoutes from "./src/routes/ai.routes.js";

const app = express();
app.use(cors());
app.use(express.json());
app.use(limiter);

// -------------------------------------------
// serve static frontend from /public
// -------------------------------------------
const __dirname = path.dirname(fileURLToPath(import.meta.url));
app.use("/", express.static(path.join(__dirname, "../public")));

// -------------------------------------------
// backend API routes
// -------------------------------------------
app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/health", healthRoutes);
app.use("/api/ai", aiRoutes);

// simple health check
app.get("/health", (_req, res) => res.json({ ok: true }));

// error handler
app.use(errorHandler);

// process-level safety nets
process.on("unhandledRejection", (err) => {
  console.error("❌ UnhandledRejection:", err);
});
process.on("uncaughtException", (err) => {
  console.error("❌ UncaughtException:", err);
});

// start server
app.listen(env.PORT, () => {
  console.log(`✅ AI Health API running at http://localhost:${env.PORT}`);
});
