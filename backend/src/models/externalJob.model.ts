import mongoose, { Schema, Document, Model } from "mongoose";

export type JobSource = "remoteok" | "weworkremotely" | "adzuna" | "themuse" | "reed" | "remotive";
export type JobType   = "Full-time" | "Part-time" | "Internship" | "Freelance" | "Contract";
export type WorkMode  = "Onsite" | "Hybrid" | "Remote";

export interface ISalaryRange {
  from?:     number;
  to?:       number;
  currency?: string;
}

export interface IExternalJob extends Document {
  source:               JobSource;
  sourceJobId:          string;
  sourceUrl:            string;
  title:                string;
  company:              string;
  companyLogo?:         string;
  description:          string;
  location:             string;
  type:                 JobType;
  workMode:             WorkMode;
  salaryRange?:         ISalaryRange;
  experience?:          number;
  skills:               string[];
  requirements:         string[];
  responsibilities:     string[];
  benefits:             string[];
  education?:           string;
  datePosted:           Date;
  applicationDeadline?: Date;
  active:               boolean;
  contentHash?:         string;
  lastSyncedAt:         Date;
  syncCount:            number;
}

const externalJobSchema = new Schema<IExternalJob>(
  {
    source:      { type: String, required: true, enum: ["remoteok","weworkremotely","adzuna","themuse","reed","remotive"] },
    sourceJobId: { type: String, required: true },
    sourceUrl:   { type: String, required: true },
    title:       { type: String, required: true },
    company:     { type: String, required: true },
    companyLogo: String,
    description: { type: String, required: true },
    location:    { type: String, required: true },
    type:        { type: String, enum: ["Full-time","Part-time","Internship","Freelance","Contract"], default: "Full-time" },
    workMode:    { type: String, enum: ["Onsite","Hybrid","Remote"], default: "Remote" },
    salaryRange: { from: Number, to: Number, currency: String },
    experience:  Number,
    skills:           [String],
    requirements:     [String],
    responsibilities: [String],
    benefits:         [String],
    education:        String,
    datePosted:           { type: Date, required: true },
    applicationDeadline:  Date,
    active:               { type: Boolean, default: true },
    contentHash:          { type: String, index: true },
    lastSyncedAt:         { type: Date, default: Date.now },
    syncCount:            { type: Number, default: 1 },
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
