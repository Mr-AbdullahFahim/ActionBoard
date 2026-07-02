import mongoose, { Schema, Document } from "mongoose";

export interface IProject extends Document {
  name: string;
  description?: string;
  color: string;
  visibility: "Private" | "Collaborative" | "Team";
  ownerId: string; // BetterAuth User ID
  teamId?: mongoose.Types.ObjectId;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProjectSchema = new Schema<IProject>(
  {
    name: { type: String, required: true, maxlength: 100 },
    description: { type: String, maxlength: 500 },
    color: { type: String, default: "#000000" },
    visibility: {
      type: String,
      enum: ["Private", "Collaborative", "Team"],
      default: "Private",
    },
    ownerId: { type: String, required: true, ref: "User" },
    teamId: { type: Schema.Types.ObjectId, ref: "Team" },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

ProjectSchema.index({ ownerId: 1, isDeleted: 1 });
ProjectSchema.index({ teamId: 1, isDeleted: 1 });

export default mongoose.models.Project || mongoose.model<IProject>("Project", ProjectSchema);
