import mongoose, { Schema, Document } from "mongoose";

export interface ITeamMember extends Document {
  teamId: mongoose.Types.ObjectId;
  userId: string; // BetterAuth User ID (String)
  role: "Admin" | "Member";
  status: "Pending" | "Accepted";
  joinedAt: Date;
}

const TeamMemberSchema = new Schema<ITeamMember>(
  {
    teamId: { type: Schema.Types.ObjectId, ref: "Team", required: true },
    userId: { type: String, required: true, ref: "User" },
    role: { type: String, enum: ["Admin", "Member"], default: "Member" },
    status: { type: String, enum: ["Pending", "Accepted"], default: "Accepted" },
    joinedAt: { type: Date, default: Date.now },
  }
);

TeamMemberSchema.index({ teamId: 1, userId: 1 }, { unique: true });
TeamMemberSchema.index({ userId: 1 });

export default mongoose.models.TeamMember || mongoose.model<ITeamMember>("TeamMember", TeamMemberSchema);
