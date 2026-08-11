import mongoose, { Schema, Document, Model } from "mongoose";

export type JobSource = "remoteok" | "weworkremotely" | "adzuna" | "themuse" | "reed" | "remotive";
// Exact same JobType and WorkMode enums as the internal Job model
export type JobType = "Full-time" | "Part-time" | "Internship" | "Freelance";
export type WorkMode = "Onsite" | "Hybrid" | "Remote";

export interface ISalaryRange {
  from?:     number;
  to?:       number;
  currency?: string;
}

// IExternalJob mirrors IJob exactly for shared fields; external-only fields are appended.
export interface IExternalJob extends Document {
  // ── Fields that mirror Job model ──────────────────────────────────────────
  title:                 string;
  description:           string;
  responsibilities:      string[];
  requirements:          string[];
  skills:                string[];
  education?:            string;
  experience?:           number;
  salaryRange?:          ISalaryRange;
  type:                  "Full-time" | "Part-time" | "Internship" | "Freelance";
  workMode:              "Onsite" | "Hybrid" | "Remote";
  location?:             string;
  datePosted:            Date;
  benefits:              string[];
  applicationDeadline?:  Date;
  active:                boolean;

  // ── ExternalJob-only metadata ─────────────────────────────────────────────
  source:      JobSource;
  sourceJobId: string;
  sourceUrl:   string;
  company:     string;      // replaces employer ObjectId for external listings
  companyLogo?:string;
  contentHash?:string;
  lastSyncedAt: Date;
  syncCount:   number;
}

const externalJobSchema = new Schema<IExternalJob>(
  {
    // ── Mirrored Job fields ───────────────────────────────────────────────────
    title:            { type: String, required: true },
    description:      { type: String, required: true },
    responsibilities: [String],
    requirements:     [String],
    skills:           [String],
    education:        String,
    experience:       Number,
    salaryRange:      { from: Number, to: Number, currency: String },
    type:    { type: String, enum: ["Full-time","Part-time","Internship","Freelance"], default: "Full-time" },
    workMode:{ type: String, enum: ["Onsite","Hybrid","Remote"], default: "Remote" },
    location: String,
    datePosted:          { type: Date, required: true },
    benefits:            [String],
    applicationDeadline: Date,
    active:              { type: Boolean, default: true },

    // ── ExternalJob-only fields ───────────────────────────────────────────────
    source:      { type: String, required: true, enum: ["remoteok","weworkremotely","adzuna","themuse","reed","remotive"] },
    sourceJobId: { type: String, required: true },
    sourceUrl:   { type: String, required: true },
    company:     { type: String, required: true },
    companyLogo: String,
    contentHash: { type: String, index: true },
    lastSyncedAt:{ type: Date, default: Date.now },
    syncCount:   { type: Number, default: 1 },
  },
  { timestamps: true }
);

externalJobSchema.index({ source: 1, sourceJobId: 1 }, { unique: true });
externalJobSchema.index({ title: "text", company: "text", description: "text", location: "text", skills: "text" });

// ── Additional query-pattern indexes ─────────────────────────────────────────
externalJobSchema.index({ active: 1, datePosted: -1 });         // listing page sort
externalJobSchema.index({ active: 1, type: 1, workMode: 1 });   // filter combos
externalJobSchema.index({ lastSyncedAt: -1 });                  // sync worker dedup

export const ExternalJob: Model<IExternalJob> = mongoose.model<IExternalJob>("ExternalJob", externalJobSchema);
