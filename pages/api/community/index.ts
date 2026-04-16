import type { NextApiRequest, NextApiResponse } from "next";
import { Types } from "mongoose";

import { DEMO_USER_ID } from "@/lib/demo-data";
import { connectToDatabase } from "@/lib/mongodb";
import { ensureDemoData } from "@/lib/seed";
import { Post } from "@/models/Post";
import { User } from "@/models/User";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    await connectToDatabase();
    await ensureDemoData();

    if (req.method === "GET") {
      const category = typeof req.query.category === "string" ? req.query.category : "전체";
      const posts = await Post.find(category === "전체" ? {} : { category })
        .sort({ createdAt: -1 })
        .populate("authorId", "nickname role")
        .lean();

      const userIds = Array.from(
        new Set(
          posts.flatMap((post) => [
            post.authorId._id.toString(),
            ...post.comments.map((comment: { authorId: Types.ObjectId }) => comment.authorId.toString())
          ])
        )
      );

      const users = await User.find({ _id: { $in: userIds } }).select("_id nickname role").lean();
      const userMap = new Map(users.map((user) => [user._id.toString(), user]));

      return res.status(200).json({
        posts: posts.map((post) => ({
          id: post._id.toString(),
          role: userMap.get(post.authorId._id.toString())?.role || "user",
          category: post.category,
          title: post.title,
          content: post.content,
          author: userMap.get(post.authorId._id.toString())?.nickname || "알 수 없음",
          likesCount: post.likesCount,
          commentsCount: post.comments.length,
          comments: post.comments.map(
            (comment: { authorId: Types.ObjectId; content: string }, index: number) => ({
            id: `${post._id.toString()}-${index}`,
            author: userMap.get(comment.authorId.toString())?.nickname || "알 수 없음",
            content: comment.content
            })
          )
        }))
      });
    }

    if (req.method === "POST") {
      const { category, title, content } = req.body as {
        category?: string;
        title?: string;
        content?: string;
      };

      if (!category || !title?.trim() || !content?.trim()) {
        return res.status(400).json({ message: "카테고리, 제목, 내용을 입력해 주세요." });
      }

      const post = await Post.create({
        authorId: new Types.ObjectId(DEMO_USER_ID),
        category,
        title: title.trim(),
        content: content.trim(),
        likesCount: 0,
        likedBy: [],
        comments: []
      });

      return res.status(201).json({
        id: post._id.toString(),
        message: "게시글이 등록되었습니다."
      });
    }

    return res.status(405).json({ message: "Method not allowed" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "커뮤니티 데이터를 처리하지 못했습니다." });
  }
}
