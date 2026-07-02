import mongoose, { Schema, Document } from "mongoose";

export interface ITeam extends Document {
  name: string;
  description?: string;
  ownerId: string; // BetterAuth User ID (String)
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TeamSchema = new Schema<ITeam>(
  {
    name: { type: String, required: true, maxlength: 50 },
    description: { type: String, maxlength: 200 },
    ownerId: { type: String, required: true },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

TeamSchema.index({ ownerId: 1, isDeleted: 1 });

export default mongoose.models.Team || mongoose.model<ITeam>("Team", TeamSchema);
