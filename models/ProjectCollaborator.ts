import mongoose, { Schema, Document } from "mongoose";

export interface IProjectCollaborator extends Document {
  projectId: mongoose.Types.ObjectId;
  userId: string; // BetterAuth User ID or PlaceholderAccount email/ID
  role: "Editor" | "Viewer";
  status: "Pending" | "Accepted";
  joinedAt: Date;
}

const ProjectCollaboratorSchema = new Schema<IProjectCollaborator>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true },
    userId: { type: String, required: true }, // Removed ref: User since it can be a placeholder email or ID
    role: { type: String, enum: ["Editor", "Viewer"], default: "Editor" },
    status: { type: String, enum: ["Pending", "Accepted"], default: "Pending" },
    joinedAt: { type: Date, default: Date.now },
  }
);

ProjectCollaboratorSchema.index({ projectId: 1, userId: 1 }, { unique: true });
ProjectCollaboratorSchema.index({ userId: 1 });

export default mongoose.models.ProjectCollaborator || mongoose.model<IProjectCollaborator>("ProjectCollaborator", ProjectCollaboratorSchema);
