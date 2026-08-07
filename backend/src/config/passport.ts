import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { Strategy as GitHubStrategy } from "passport-github2";
import { Strategy as LinkedInStrategy } from "passport-linkedin-oauth2";
import { User } from "../models/user.model.js";
import { OAuthSettings } from "../models/oauthSettings.model.js";
import { logger } from "../utils/logger.js";

// ── Helper: find or create user from OAuth profile ────────────────────────────
async function findOrCreateOAuthUser(
  provider: "google" | "github" | "linkedin",
  profile: {
    id: string;
    displayName?: string;
    emails?: Array<{ value: string }>;
    photos?: Array<{ value: string }>;
  }
) {
  const email = profile.emails?.[0]?.value?.toLowerCase();
  if (!email) throw new Error(`No email returned from ${provider}`);

  // Try to find existing user
  let user = await User.findOne({ email });

  if (!user) {
    const username = `${email.split("@")[0]}_${Date.now()}`;
    user = await User.create({
      email,
      username: username.toLowerCase(),
      // Random password — OAuth users won't use it
      password: `OAuth_${provider}_${profile.id}_${Math.random().toString(36)}`,
      role: "jobSeeker",
      userProfile: {
        name: profile.displayName ?? email.split("@")[0],
        profilePicture: profile.photos?.[0]?.value ?? undefined,
        doneOnboarding: false,
      },
    });
    logger.info(`New OAuth user created via ${provider}: ${email}`);
  }

  return user;
}

// ── Google Strategy ───────────────────────────────────────────────────────────
passport.use(
  new GoogleStrategy(
    {
      clientID:     process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      callbackURL:  `${process.env.OAUTH_CALLBACK_URL}/api/v1/auth/google/callback`,
    },
    async (_accessToken, _refreshToken, profile, done) => {
      try {
        const settings = await OAuthSettings.findOne();
        if (!settings?.google?.enabled) {
          return done(null, false, { message: "Google login is currently disabled" });
        }
        const user = await findOrCreateOAuthUser("google", profile);
        return done(null, user);
      } catch (err) {
        logger.error("Google OAuth error", { error: (err as Error).message });
        return done(err as Error);
      }
    }
  )
);

// ── GitHub Strategy ───────────────────────────────────────────────────────────
passport.use(
  new GitHubStrategy(
    {
      clientID:     process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
      callbackURL:  `${process.env.OAUTH_CALLBACK_URL}/api/v1/auth/github/callback`,
      scope: ["user:email"],
    },
    async (_accessToken: string, _refreshToken: string, profile: any, done: any) => {
      try {
        const settings = await OAuthSettings.findOne();
        if (!settings?.github?.enabled) {
          return done(null, false, { message: "GitHub login is currently disabled" });
        }
        const user = await findOrCreateOAuthUser("github", profile);
        return done(null, user);
      } catch (err) {
        logger.error("GitHub OAuth error", { error: (err as Error).message });
        return done(err as Error);
      }
    }
  )
);

// ── LinkedIn Strategy ─────────────────────────────────────────────────────────
passport.use(
  new LinkedInStrategy(
    {
      clientID:     process.env.LINKEDIN_CLIENT_ID!,
      clientSecret: process.env.LINKEDIN_CLIENT_SECRET!,
      callbackURL:  `${process.env.OAUTH_CALLBACK_URL}/api/v1/auth/linkedin/callback`,
      scope: ["r_emailaddress", "r_liteprofile"],
    },
    async (_accessToken: string, _refreshToken: string, profile: any, done: any) => {
      try {
        const settings = await OAuthSettings.findOne();
        if (!settings?.linkedin?.enabled) {
          return done(null, false, { message: "LinkedIn login is currently disabled" });
        }
        const user = await findOrCreateOAuthUser("linkedin", profile);
        return done(null, user);
      } catch (err) {
        logger.error("LinkedIn OAuth error", { error: (err as Error).message });
        return done(err as Error);
      }
    }
  )
);

// Passport doesn't use sessions — we issue JWTs instead
passport.serializeUser((user: any, done) => done(null, user._id));
passport.deserializeUser(async (id: string, done) => {
  try {
    const user = await User.findById(id).select("-password -refreshToken");
    done(null, user);
  } catch (err) {
    done(err);
  }
});

export default passport;
