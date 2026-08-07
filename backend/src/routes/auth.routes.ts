import { Router, Request, Response, NextFunction } from "express";
import passport from "../config/passport.js";
import { oauthCallback, getPublicOAuthProviders } from "../controllers/oauth.controller.js";
import { OAuthSettings } from "../models/oauthSettings.model.js";
import { ApiError } from "../utils/ApiError.js";

const router = Router();

const FRONTEND_URL = process.env.FRONTEND_URL ?? "http://localhost:5173";

// ── Guard middleware: check if a provider is enabled before redirecting ────────
const requireProvider =
  (provider: "google" | "github" | "linkedin") =>
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const settings = await OAuthSettings.findOne();
      const enabled = settings?.[provider]?.enabled ?? false;
      if (!enabled) {
        return res.redirect(
          `${FRONTEND_URL}/login?error=provider_disabled&provider=${provider}`
        );
      }
      next();
    } catch {
      next(new ApiError(500, "OAuth settings unavailable"));
    }
  };

// ── Public: list enabled providers ───────────────────────────────────────────
router.get("/providers", getPublicOAuthProviders);

// ── Google ────────────────────────────────────────────────────────────────────
router.get(
  "/google",
  requireProvider("google"),
  passport.authenticate("google", { scope: ["profile", "email"], session: false })
);
router.get(
  "/google/callback",
  passport.authenticate("google", {
    failureRedirect: `${FRONTEND_URL}/login?error=google_failed`,
    session: false,
  }),
  oauthCallback("google")
);

// ── GitHub ────────────────────────────────────────────────────────────────────
router.get(
  "/github",
  requireProvider("github"),
  passport.authenticate("github", { scope: ["user:email"], session: false })
);
router.get(
  "/github/callback",
  passport.authenticate("github", {
    failureRedirect: `${FRONTEND_URL}/login?error=github_failed`,
    session: false,
  }),
  oauthCallback("github")
);

// ── LinkedIn ──────────────────────────────────────────────────────────────────
router.get(
  "/linkedin",
  requireProvider("linkedin"),
  passport.authenticate("linkedin", { session: false })
);
router.get(
  "/linkedin/callback",
  passport.authenticate("linkedin", {
    failureRedirect: `${FRONTEND_URL}/login?error=linkedin_failed`,
    session: false,
  }),
  oauthCallback("linkedin")
);

export default router;
