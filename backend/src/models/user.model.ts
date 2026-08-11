import mongoose, { Schema, Document, Model } from "mongoose";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

// ── Interfaces ────────────────────────────────────────────────────────────────

export interface IEducation {
  institution?: string;
  degree?: string;
  fieldOfStudy?: string;
  startYear?: number;
  endYear?: number;
}

export interface IWorkExperience {
  jobTitle?: string;
  company?: { name?: string; logoUrl?: string };
  startMonth?: Date;
  endMonth?: Date;
  description?: string;
}

export interface ISocialProfiles {
  github?: string;
  twitter?: string;
  linkedin?: string;
  portfolioWebsite?: string;
}

export interface IJobSeekerProfile {
  name?: string;
  bio?: string;
  location?: string;
  address?: { city?: string; country?: string };
  profilePicture?: string;
  resume?: string;
  skills?: string[];
  education?: IEducation[];
  workExperience?: IWorkExperience[];
  socialProfiles?: ISocialProfiles;
  savedJobs?: mongoose.Types.ObjectId[];
  applications?: mongoose.Types.ObjectId[];
  certifications?: string[];
  languages?: string[];
  interests?: string[];
  projectExperience?: unknown[];
  yearsOfExperience?: number;
  doneOnboarding?: boolean;
  aiUseLimit?: number;
  dateOfBirth?: Date;
  gender?: string;
  nationality?: string;
  contactNumber?: string;
  jobPreferences?: Record<string, unknown>;
  publicProfile?: boolean;
}

export interface IEmployerProfile {
  companyName?: string;
  companyDescription?: string;
  companySize?: string;
  companyLogo?: string;
  companySocialProfiles?: ISocialProfiles;
  jobListings?: mongoose.Types.ObjectId[];
  employeeBenefits?: string[];
  doneOnboarding?: boolean;
  aiUseLimit?: number;
}

export type IUserProfile = IJobSeekerProfile | IEmployerProfile | { name?: string };

export interface IUser extends Document {
  username: string;
  password: string;
  email: string;
  role: "jobSeeker" | "employer" | "admin";
  refreshToken?: string;
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  userProfile: IUserProfile;
  createdAt: Date;
  updatedAt: Date;
  isPasswordCorrect(password: string): Promise<boolean>;
  generateAccessToken(): string;
  generateRefreshToken(): string;
}

// ── Schema ────────────────────────────────────────────────────────────────────

const userSchema = new Schema<IUser>(
  {
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    role: {
      type: String,
      required: true,
      enum: ["jobSeeker", "employer", "admin"],
    },
    refreshToken: String,
    resetPasswordToken: String,
    resetPasswordExpires: Date,
    userProfile: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

// ── Indexes ───────────────────────────────────────────────────────────────────
// email and username already have unique:true which creates indexes automatically.
// These additional indexes cover the most common query patterns:
userSchema.index({ role: 1 });                              // admin: filter by role
userSchema.index({ "userProfile.doneOnboarding": 1 });     // redirect after login
userSchema.index({ role: 1, "userProfile.doneOnboarding": 1 }); // getCompanies query

// ── Pre-save hooks ────────────────────────────────────────────────────────────

userSchema.pre("save", function (next) {
  if (!this.isNew) return next();

  if (this.role === "jobSeeker") {
    const defaults: IJobSeekerProfile = {
      doneOnboarding: false,
      profilePicture:
        "https://upload.wikimedia.org/wikipedia/commons/2/2c/Default_pfp.svg",
      savedJobs: [],
      skills: [],
      certifications: [],
      languages: [],
      interests: [],
      projectExperience: [],
      education: [],
      workExperience: [],
      applications: [],
      aiUseLimit: 10, // raised from 1 → 10 so users don't hit quota after one call
    };
    this.userProfile = { ...defaults, ...(this.userProfile as object) };
  } else if (this.role === "employer") {
    const defaults: IEmployerProfile = {
      doneOnboarding: false,
      companyLogo:
        "https://upload.wikimedia.org/wikipedia/commons/2/2c/Default_pfp.svg",
      jobListings: [],
      employeeBenefits: [],
      aiUseLimit: 10,
    };
    this.userProfile = { ...defaults, ...(this.userProfile as object) };
  }
  next();
});

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// ── Methods ───────────────────────────────────────────────────────────────────

userSchema.methods.isPasswordCorrect = async function (
  password: string
): Promise<boolean> {
  return bcrypt.compare(password, this.password);
};

userSchema.methods.generateAccessToken = function (): string {
  return jwt.sign(
    { _id: this._id, email: this.email, username: this.username },
    process.env.ACCESS_TOKEN_SECRET as string,
    { expiresIn: process.env.ACCESS_TOKEN_EXPIRY ?? "1d" } as any
  );
};

userSchema.methods.generateRefreshToken = function (): string {
  return jwt.sign(
    { _id: this._id },
    process.env.REFRESH_TOKEN_SECRET as string,
    { expiresIn: process.env.REFRESH_TOKEN_EXPIRY ?? "10d" } as any
  );
};

export const User: Model<IUser> = mongoose.model<IUser>("User", userSchema);
