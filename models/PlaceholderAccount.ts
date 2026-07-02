import mongoose, { Schema, Document } from "mongoose";

export interface IPlaceholderAccount extends Document {
  email: string;
  mappedUserId?: string; // Set when user actually registers, to clean up async if needed
}

const PlaceholderAccountSchema = new Schema<IPlaceholderAccount>(
  {
    email: { type: String, required: true, unique: true },
    mappedUserId: { type: String },
  },
  { timestamps: true }
);

export default mongoose.models.PlaceholderAccount || mongoose.model<IPlaceholderAccount>("PlaceholderAccount", PlaceholderAccountSchema);
