import { Schema, model, models, Types } from "mongoose";

export interface IStudySession {
  userId: Types.ObjectId;
  subjectName: string;
  startTime: Date;
  endTime?: Date;
  duration: number;
}

const StudySessionSchema = new Schema<IStudySession>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    subjectName: { type: String, required: true, trim: true },
    startTime: { type: Date, required: true },
    endTime: { type: Date },
    duration: { type: Number, default: 0 }
  },
  {
    timestamps: true
  }
);

export const StudySession =
  models.StudySession || model<IStudySession>("StudySession", StudySessionSchema);
