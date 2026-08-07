import mongoose, { Schema, Document, Model } from "mongoose";

export interface IJob extends Document {
  title:                 string;
  description:           string;
  responsibilities:      string[];
  requirements:          string[];
  skills:                string[];
  education?:            string;
  experience?:           number;
  salaryRange?: {
    from?: number;
    to?:   number;
  };
  type:                  "Full-time" | "Part-time" | "Internship" | "Freelance";
  workMode:              "Onsite" | "Hybrid" | "Remote";
  location?:             string;
  datePosted:            Date;
  employer:              mongoose.Types.ObjectId;
  applicants:            mongoose.Types.ObjectId[];
  shortlistedCandidates: mongoose.Types.ObjectId[];
  benefits:              string[];
  applicationDeadline?:  Date;
  additionalRequirements?: string;
  urgent?:               boolean;
  numberOfOpenings?:     number;
  active:                boolean;
}

const jobSchema = new Schema<IJob>(
  {
    title:            { type: String, required: true },
    description:      { type: String, required: true },
    responsibilities: [String],
    requirements:     [String],
    skills:           [String],
    education:        String,
    experience:       Number,
    salaryRange: { from: Number, to: Number },
    type:    { type: String, enum: ["Full-time","Part-time","Internship","Freelance"], default: "Full-time" },
    workMode:{ type: String, enum: ["Onsite","Hybrid","Remote"], default: "Onsite" },
    location: String,
    datePosted: { type: Date, default: Date.now },
    employer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    applicants:            [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    shortlistedCandidates: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    benefits:              [String],
    applicationDeadline:   Date,
    additionalRequirements: String,
    urgent:          Boolean,
    numberOfOpenings: Number,
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// ── Indexes for query performance ─────────────────────────────────────────────
// getJobs query filters: active jobs sorted by date, filtered by type/workMode/location
jobSchema.index({ datePosted: -1 });                        // sort by newest first
jobSchema.index({ employer: 1, datePosted: -1 });           // employer dashboard listings
jobSchema.index({ active: 1, datePosted: -1 });             // listing page default query
jobSchema.index({ type: 1, workMode: 1, active: 1 });       // filter by type + workMode
jobSchema.index({ location: "text", title: "text", description: "text", skills: "text" }); // text search

export const Job: Model<IJob> = mongoose.model<IJob>("Job", jobSchema);
