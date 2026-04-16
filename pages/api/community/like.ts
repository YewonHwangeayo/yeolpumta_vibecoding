import type { NextApiRequest, NextApiResponse } from "next";
import { Types } from "mongoose";

import { DEMO_USER_ID } from "@/lib/demo-data";
import { connectToDatabase } from "@/lib/mongodb";
import { Post } from "@/models/Post";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const { postId } = req.body as { postId?: string };

  if (!postId) {
    return res.status(400).json({ message: "게시글 정보가 올바르지 않습니다." });
  }

  try {
    await connectToDatabase();

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: "게시글을 찾을 수 없습니다." });
    }

    const alreadyLiked = post.likedBy.some(
      (userId: Types.ObjectId) => userId.toString() === new Types.ObjectId(DEMO_USER_ID).toString()
    );

    if (!alreadyLiked) {
      post.likedBy.push(new Types.ObjectId(DEMO_USER_ID));
      post.likesCount += 1;
      await post.save();
    }

    return res.status(200).json({
      likesCount: post.likesCount
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "좋아요 처리에 실패했습니다." });
  }
}
