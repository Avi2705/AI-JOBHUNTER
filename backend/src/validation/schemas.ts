import { z } from "zod";

// ── Reusable field validators ──────────────────────────────────────────────────
const emailField = z
  .string({ required_error: "Email is required" })
  .email("Invalid email format")
  .toLowerCase()
  .trim();

const passwordField = z
  .string({ required_error: "Password is required" })
  .min(6, "Password must be at least 6 characters")
  .regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/,
    "Password must include uppercase, lowercase, a number and a special character (@$!%*?&)"
  );

const mongoId = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid ID format");

// ── Auth schemas ───────────────────────────────────────────────────────────────
export const signupSchema = z.object({
  email: emailField,
  password: passwordField,
  role: z.enum(["jobSeeker", "employer"], {
    errorMap: () => ({ message: "role must be jobSeeker or employer" }),
  }),
  userProfile: z.record(z.unknown()).optional(),
});

export const loginSchema = z.object({
  email: emailField,
  password: z.string({ required_error: "Password is required" }).min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: emailField,
});

export const resetPasswordSchema = z.object({
  token: z.string({ required_error: "Reset token is required" }).min(1, "Reset token is required"),
  newPassword: passwordField,
});

// ── Job schemas ────────────────────────────────────────────────────────────────
export const postJobSchema = z.object({
  title: z.string({ required_error: "Title is required" }).trim().min(3, "Title must be at least 3 characters"),
  description: z.string({ required_error: "Description is required" }).min(10, "Description must be at least 10 characters"),
  type: z.enum(["Full-time", "Part-time", "Internship", "Freelance"], {
    errorMap: () => ({ message: "type must be Full-time, Part-time, Internship or Freelance" }),
  }),
  workMode: z.enum(["Onsite", "Hybrid", "Remote"], {
    errorMap: () => ({ message: "workMode must be Onsite, Hybrid or Remote" }),
  }),
  location: z.string().trim().optional(),
  // coerce — form selects send strings like "0", "5"
  experience: z.coerce.number().min(0).max(50).optional(),
  salaryRange: z
    .object({
      from: z.coerce.number().min(0).optional(),
      to:   z.coerce.number().min(0).optional(),
      currency: z.string().default("INR"),
    })
    .optional(),
  skills: z.array(z.string().trim()).max(20).optional(),
  requirements: z.array(z.string().trim()).optional(),
  responsibilities: z.array(z.string().trim()).optional(),
  benefits: z.array(z.string().trim()).optional(),
  numberOfOpenings: z.coerce.number().int().min(0).optional(),
  // Accept plain date "2025-01-01" OR full ISO datetime
  applicationDeadline: z.union([
    z.string().datetime({ offset: true }),
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format"),
    z.string().length(0), // allow empty
  ]).optional().transform((v) => (v === "" ? undefined : v)),
  urgent: z.boolean().optional(),
  additionalRequirements: z.string().optional(),
  primaryRole: z.string().optional(),
  // employer ID — sent by frontend, ignore validation
  employer: z.unknown().optional(),
});

// ── Profile update schema ─────────────────────────────────────────────────────
// ── Reusable: accept any string for social URLs — no strict URL validation ─────
// Users enter partial URLs, handles, or plain text. The controller stores them as-is.
const optionalUrl = z.string().optional();

export const updateJobSeekerProfileSchema = z.object({
  name:              z.string().trim().min(2, "Name must be at least 2 characters").optional(),
  bio:               z.string().trim().max(500, "Bio must be under 500 characters").optional(),
  location:          z.string().trim().optional(),
  contactNumber:     z.string().trim().optional(),
  dateOfBirth:       z.union([z.string().trim(), z.date()]).optional(),
  address:           z.object({ city: z.string().optional(), country: z.string().optional() }).optional(),
  primaryRole:       z.string().trim().optional(),
  // coerce string → number so select inputs ("1","2") pass through correctly
  yearsOfExperience: z.coerce.number().min(0).max(60).optional(),
  gender:            z.enum(["Male","Female","Other","Prefer not to say"]).optional(),
  skills:            z.array(z.string().trim()).max(30).optional(),
  doneOnboarding:    z.boolean().optional(),
  publicProfile:     z.boolean().optional(),
  resume:            z.string().optional(),
  certifications:    z.array(z.string()).optional(),
  languages:         z.array(z.string()).optional(),
  interests:         z.array(z.string()).optional(),
  education: z.array(
    z.object({
      institution:  z.string().trim().optional(),
      degree:       z.string().trim().optional(),
      fieldOfStudy: z.string().trim().optional(),
      startYear:    z.coerce.number().int().min(1950).max(2100).optional(),
      endYear:      z.coerce.number().int().min(1950).max(2100).optional(),
    })
  ).optional(),
  workExperience: z.array(
    z.object({
      jobTitle:   z.string().trim().optional(),
      role:       z.string().trim().optional(),
      company: z.union([
        z.string().trim(),
        z.object({
          name:    z.string().trim().optional(),
          logoUrl: optionalUrl,
        }).passthrough()
      ]).optional(),
      startMonth:  z.union([z.string(), z.date()]).optional(),
      startDate:   z.union([z.string(), z.date()]).optional(),
      endMonth:    z.union([z.string(), z.date(), z.null()]).optional(),
      endDate:     z.union([z.string(), z.date(), z.null()]).optional(),
      description: z.string().trim().optional(),
      currentlyWorking: z.boolean().optional(),
    }).passthrough()
  ).optional(),
  socialProfiles: z.object({
    github:           optionalUrl,
    twitter:          optionalUrl,
    linkedin:         optionalUrl,
    portfolioWebsite: optionalUrl,
  }).optional(),
  jobPreferences: z.record(z.unknown()).optional(),
  // employer profile fields (shared endpoint)
  companyName:        z.string().trim().optional(),
  companyDescription: z.string().trim().optional(),
  // Accept "10-50" string or coerce object { from, to } to string
  companySize: z.union([
    z.string().trim(),
    z.object({ from: z.string().optional(), to: z.string().optional() })
      .transform((v) => [v.from, v.to].filter(Boolean).join("-")),
  ]).optional(),
  companyLogo:        optionalUrl,
  // Accept both "linkedin" and the legacy "linkedIn" key from old code
  companySocialProfiles: z.object({
    github:           optionalUrl,
    twitter:          optionalUrl,
    linkedin:         optionalUrl,
    linkedIn:         optionalUrl, // legacy key from old CompanyOnboarding
    portfolioWebsite: optionalUrl,
  }).passthrough().optional(),
});

// ── Skill schema ──────────────────────────────────────────────────────────────
export const skillSchema = z.object({
  skill: z
    .string({ required_error: "skill is required" })
    .trim()
    .min(1, "Skill cannot be empty")
    .max(50, "Skill name is too long"),
});

// ── ATS score schema ──────────────────────────────────────────────────────────
export const atsScoreSchema = z.object({
  resumeUrl: z.string().url("resumeUrl must be a valid URL").optional(),
  jobId: mongoId.optional(),
  isExternal: z.boolean().optional(),
});

// ── Admin: create user ────────────────────────────────────────────────────────
export const createAdminUserSchema = z.object({
  email: emailField,
  password: passwordField,
  name: z.string({ required_error: "name is required" }).trim().min(2),
});

// ── Admin: create company ─────────────────────────────────────────────────────
export const createAdminCompanySchema = z.object({
  email: emailField,
  password: passwordField,
  companyName: z.string({ required_error: "companyName is required" }).trim().min(2),
  companySize: z.string().optional(),
});

// ── Admin: OAuth settings ─────────────────────────────────────────────────────
export const oauthSettingsSchema = z.object({
  google:   z.object({ enabled: z.boolean() }).optional(),
  github:   z.object({ enabled: z.boolean() }).optional(),
  linkedin: z.object({ enabled: z.boolean() }).optional(),
});
