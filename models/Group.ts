import { Schema, model, models, Types } from "mongoose";

export interface IGroup {
  name: string;
  members: Types.ObjectId[];
  typeAuth: boolean;
  typeRanking: boolean;
}

const GroupSchema = new Schema<IGroup>(
  {
    name: { type: String, required: true, trim: true },
    members: [{ type: Schema.Types.ObjectId, ref: "User" }],
    typeAuth: { type: Boolean, default: false },
    typeRanking: { type: Boolean, default: false }
  },
  {
    timestamps: true
  }
);

export const Group = models.Group || model<IGroup>("Group", GroupSchema);
