import type { NextApiRequest, NextApiResponse } from "next";
import { FlattenMaps, Types } from "mongoose";

import { connectToDatabase } from "@/lib/mongodb";
import { DEMO_USER_ID } from "@/lib/demo-data";
import { IUser, User } from "@/models/User";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const query = typeof req.query.q === "string" ? req.query.q.trim() : "";

  try {
    await connectToDatabase();

    const me = await User.findById(DEMO_USER_ID).lean<FlattenMaps<IUser> & { _id: Types.ObjectId }>();
    const followingSet = new Set(
      (me?.following || []).map((item: Types.ObjectId) => item.toString())
    );

    const users = await User.find({
      _id: { $ne: DEMO_USER_ID },
      ...(query
        ? {
            nickname: {
              $regex: query,
              $options: "i"
            }
          }
        : {})
    })
      .select("_id nickname email isStudying totalStudyTime")
      .limit(10)
      .lean();

    return res.status(200).json({
      users: users.map((user) => ({
        id: user._id.toString(),
        nickname: user.nickname,
        email: user.email,
        isStudying: user.isStudying,
        totalStudyTime: user.totalStudyTime,
        isFollowing: followingSet.has(user._id.toString())
      }))
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "사용자 검색에 실패했습니다." });
  }
}
