import mongoose, { Schema, Document, Model } from "mongoose";

export interface IOAuthProvider {
  enabled: boolean;
}

export interface IOAuthSettings extends Document {
  google:   IOAuthProvider;
  github:   IOAuthProvider;
  linkedin: IOAuthProvider;
}

const providerSchema = new Schema<IOAuthProvider>(
  { enabled: { type: Boolean, default: false } },
  { _id: false }
);

const oauthSettingsSchema = new Schema<IOAuthSettings>(
  {
    google:   { type: providerSchema, default: () => ({ enabled: true  }) },
    github:   { type: providerSchema, default: () => ({ enabled: false }) },
    linkedin: { type: providerSchema, default: () => ({ enabled: false }) },
  },
  { timestamps: true }
);

export const OAuthSettings: Model<IOAuthSettings> = mongoose.model<IOAuthSettings>(
  "OAuthSettings",
  oauthSettingsSchema
);
