import mongoose, { Schema, Document } from "mongoose";

// This maps to the BetterAuth default users collection
export interface IUser extends Document<string> {
  _id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    emailVerified: { type: Boolean, default: false },
    image: { type: String },
  },
  { timestamps: true }
);

// We need to tell mongoose to use the 'users' collection mapped by BetterAuth
export default mongoose.models.User || mongoose.model<IUser>("User", UserSchema, "users");
