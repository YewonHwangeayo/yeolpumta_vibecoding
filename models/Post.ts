import { Schema, model, models, Types } from "mongoose";

interface PostComment {
  authorId: Types.ObjectId;
  content: string;
  createdAt: Date;
}

export interface IPost {
  authorId: Types.ObjectId;
  category: string;
  title: string;
  content: string;
  likesCount: number;
  likedBy: Types.ObjectId[];
  comments: PostComment[];
}

const PostCommentSchema = new Schema<PostComment>(
  {
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, required: true, trim: true },
    createdAt: { type: Date, default: Date.now }
  },
  {
    _id: false
  }
);

const PostSchema = new Schema<IPost>(
  {
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    category: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true, trim: true },
    likesCount: { type: Number, default: 0 },
    likedBy: [{ type: Schema.Types.ObjectId, ref: "User" }],
    comments: [PostCommentSchema]
  },
  {
    timestamps: true
  }
);

export const Post = models.Post || model<IPost>("Post", PostSchema);
