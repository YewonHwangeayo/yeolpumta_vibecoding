import type { NextApiRequest, NextApiResponse } from "next";
import { Types } from "mongoose";

import { DEMO_USER_ID } from "@/lib/demo-data";
import { connectToDatabase } from "@/lib/mongodb";
import { Post } from "@/models/Post";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const { postId, content } = req.body as { postId?: string; content?: string };

  if (!postId || !content?.trim()) {
    return res.status(400).json({ message: "댓글 내용을 입력해 주세요." });
  }

  try {
    await connectToDatabase();

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: "게시글을 찾을 수 없습니다." });
    }

    post.comments.push({
      authorId: new Types.ObjectId(DEMO_USER_ID),
      content: content.trim(),
      createdAt: new Date()
    });
    await post.save();

    return res.status(200).json({
      commentsCount: post.comments.length
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "댓글 등록에 실패했습니다." });
  }
}
