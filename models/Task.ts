import mongoose, { Schema, Document } from "mongoose";

export interface ITask extends Document {
  projectId: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  priority: "Low" | "Medium" | "High" | "Urgent";
  dueDate?: Date;
  assigneeIds?: string[]; // User IDs or Placeholder Account IDs
  creatorId: string;
  isCompleted: boolean;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TaskSchema = new Schema<ITask>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true },
    title: { type: String, required: true, maxlength: 200 },
    description: { type: String, maxlength: 1000 },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High", "Urgent"],
      default: "Medium",
    },
    dueDate: { type: Date },
    assigneeIds: [{ type: String }],
    creatorId: { type: String, required: true, ref: "User" },
    isCompleted: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

TaskSchema.index({ projectId: 1, isDeleted: 1 });
TaskSchema.index({ assigneeIds: 1, isDeleted: 1 });
TaskSchema.index({ dueDate: 1 });

export default mongoose.models.Task || mongoose.model<ITask>("Task", TaskSchema);
