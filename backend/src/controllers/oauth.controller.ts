import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { OAuthSettings } from "../models/oauthSettings.model.js";
import { User, IUser } from "../models/user.model.js";
import { logger } from "../utils/logger.js";

const FRONTEND_URL = process.env.FRONTEND_URL ?? "http://localhost:5173";

const cookieOptions = {
  httpOnly: true,
  secure:   process.env.NODE_ENV === "production",
  sameSite: (process.env.NODE_ENV === "production" ? "none" : "lax") as "none" | "lax",
  maxAge:   1000 * 60 * 60 * 24 * 7, // 7 days
};

// ── Helper: generate tokens and redirect ─────────────────────────────────────
const generateTokens = async (userId: unknown) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(500, "User not found while generating tokens");
  const accessToken  = user.generateAccessToken();
  const refreshToken = user.generateRefreshToken();
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });
  return { accessToken, refreshToken };
};

// ── OAuth success callback handler (shared for all providers) ─────────────────
export const oauthCallback = (provider: string) =>
  asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      logger.warn(`OAuth callback reached without user — provider: ${provider}`);
      return res.redirect(
        `${FRONTEND_URL}/login?error=oauth_failed&provider=${provider}`
      );
    }

    const user = req.user as IUser;
    const { accessToken, refreshToken } = await generateTokens(user._id);

    logger.info(`OAuth login successful — provider: ${provider}, user: ${user.email}`);

    // Determine redirect path based on onboarding status
    const profile = user.userProfile as Record<string, unknown>;
    const doneOnboarding = profile?.doneOnboarding === true;
    const redirectPath = doneOnboarding ? "/" : "/user-onboarding";

    return res
      .cookie("accessToken",  accessToken,  cookieOptions)
      .cookie("refreshToken", refreshToken, cookieOptions)
      .redirect(`${FRONTEND_URL}${redirectPath}?oauth=success`);
  });

// ── GET /api/v1/admin/oauth-settings ─────────────────────────────────────────
export const getOAuthSettings = asyncHandler(async (_req: Request, res: Response) => {
  let settings = await OAuthSettings.findOne();
  if (!settings) {
    // Create defaults on first access
    settings = await OAuthSettings.create({});
  }
  return res.status(200).json(new ApiResponse(200, settings, "OAuth settings fetched"));
});

// ── PATCH /api/v1/admin/oauth-settings ────────────────────────────────────────
export const updateOAuthSettings = asyncHandler(async (req: Request, res: Response) => {
  const { google, github, linkedin } = req.body as {
    google?:   { enabled: boolean };
    github?:   { enabled: boolean };
    linkedin?: { enabled: boolean };
  };

  let settings = await OAuthSettings.findOne();
  if (!settings) settings = await OAuthSettings.create({});

  if (google   !== undefined) settings.google.enabled   = google.enabled;
  if (github   !== undefined) settings.github.enabled   = github.enabled;
  if (linkedin !== undefined) settings.linkedin.enabled = linkedin.enabled;

  await settings.save();

  logger.info("OAuth settings updated", {
    google:   settings.google.enabled,
    github:   settings.github.enabled,
    linkedin: settings.linkedin.enabled,
  });

  return res.status(200).json(new ApiResponse(200, settings, "OAuth settings updated"));
});

// ── GET /api/v1/auth/providers — public endpoint for frontend ─────────────────
export const getPublicOAuthProviders = asyncHandler(async (_req: Request, res: Response) => {
  let settings = await OAuthSettings.findOne();
  if (!settings) settings = await OAuthSettings.create({});

  return res.status(200).json(
    new ApiResponse(200, {
      google:   settings.google.enabled,
      github:   settings.github.enabled,
      linkedin: settings.linkedin.enabled,
    }, "OAuth providers fetched")
  );
});
