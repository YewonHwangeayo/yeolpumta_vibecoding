import { Schema, model, models, Types } from "mongoose";

export type UserRole = "user" | "admin";

export interface IUser {
  email: string;
  nickname: string;
  role: UserRole;
  followers: Types.ObjectId[];
  following: Types.ObjectId[];
  totalStudyTime: number;
  isStudying: boolean;
}

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, trim: true },
    nickname: { type: String, required: true, unique: true, trim: true },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user"
    },
    followers: [{ type: Schema.Types.ObjectId, ref: "User" }],
    following: [{ type: Schema.Types.ObjectId, ref: "User" }],
    totalStudyTime: { type: Number, default: 0 },
    isStudying: { type: Boolean, default: false }
  },
  {
    timestamps: true
  }
);

export const User = models.User || model<IUser>("User", UserSchema);
