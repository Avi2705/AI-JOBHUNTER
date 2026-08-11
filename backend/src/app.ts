import express, { Application, Request, Response, NextFunction } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import path from "path";
import { fileURLToPath } from "url";
import { PRODUCTION_URL } from "./constants.js";
import { ApiError } from "./utils/ApiError.js";
import { logger } from "./utils/logger.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const app: Application = express();

// ── CORS ──────────────────────────────────────────────────────────────────────
app.use(
  cors({
    origin:
      process.env.NODE_ENV === "production"
        ? PRODUCTION_URL
        : ["http://localhost:5173", "http://localhost:3000"],
    credentials: true,
  })
);

// ── Body parsers ──────────────────────────────────────────────────────────────
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));
// Primary: C:\...\JOB-HUNTER-CURRENT\uploads  (project root — where new files land)
app.use("/uploads", express.static(path.resolve(__dirname, "../../uploads")));
// Fallback: C:\...\JOB-HUNTER-CURRENT\backend\uploads  (where old files may have been saved)
app.use("/uploads", express.static(path.resolve(__dirname, "../uploads")));
app.use(cookieParser());

// ── Passport (OAuth) — disabled until OAuth credentials are configured ────────
// app.use(passport.initialize());

// ── Request logger ────────────────────────────────────────────────────────────
app.use((req: Request, _res: Response, next: NextFunction) => {
  logger.debug(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.headers["user-agent"],
  });
  next();
});

// ── Rate limiters ─────────────────────────────────────────────────────────────

// Global: 200 requests per 15 min per IP
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { statusCode: 429, message: "Too many requests. Please try again later.", success: false },
});

// Auth endpoints: 10 requests per 15 min (brute-force protection)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { statusCode: 429, message: "Too many login attempts. Please try again in 15 minutes.", success: false },
});

// AI endpoints: 5 requests per hour per IP
const aiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { statusCode: 429, message: "AI quota exceeded. Please wait before making more AI requests.", success: false },
});

app.use(globalLimiter);

// ── Routes ────────────────────────────────────────────────────────────────────
import userRouter    from "./routes/user.routes.js";
import jobRouter     from "./routes/jobs.routes.js";
import companyRouter from "./routes/company.routes.js";
import adminRouter   from "./routes/admin.routes.js";
// import authRouter    from "./routes/auth.routes.js"; // OAuth disabled

// Apply auth rate limiter to login/signup
app.use("/api/v1/users/login",  authLimiter);
app.use("/api/v1/users/signup", authLimiter);

// Apply AI rate limiter to AI endpoints
app.use("/api/v1/users/resume/score",         aiLimiter);
app.use("/api/v1/users/profile/gap-analysis",  aiLimiter);
app.use("/api/v1/match-score",                 aiLimiter);
app.use("/api/v1/generate-job-description",    aiLimiter);

// Sync can take up to 2 minutes — give it a 3 minute timeout
app.use("/api/v1/admin/sync/trigger", (req, res, next) => {
  res.setTimeout(180_000); // 3 minutes
  next();
});

app.use("/api/v1/users",   userRouter);
app.use("/api/v1/",        jobRouter);
app.use("/api/v1/company", companyRouter);
app.use("/api/v1/admin",   adminRouter);
// app.use("/api/v1/auth",    authRouter); // OAuth disabled

// ── Health check ──────────────────────────────────────────────────────────────
app.get("/api/v1/health", (_req, res) => {
  res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
});

// ── 404 handler ───────────────────────────────────────────────────────────────
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    statusCode: 404,
    message: "Route not found",
    success: false,
    data: null,
  });
});

// ── Global error handler ──────────────────────────────────────────────────────
app.use((err: ApiError, _req: Request, res: Response, _next: NextFunction) => {
  const statusCode = err.statusCode ?? 500;

  if (statusCode >= 500) {
    logger.error(`[${statusCode}] ${err.message}`, {
      stack:  err.stack,
      errors: err.errors,
    });
  } else {
    logger.warn(`[${statusCode}] ${err.message}`);
  }

  res.status(statusCode).json({
    statusCode,
    message: err.message ?? "Internal Server Error",
    success: false,
    errors:  err.errors ?? [],
    data:    null,
  });
});
