import type { NextApiRequest, NextApiResponse } from "next";

import { connectToDatabase } from "@/lib/mongodb";
import { DEMO_USER_ID } from "@/lib/demo-data";
import { User } from "@/models/User";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const { targetUserId } = req.body as { targetUserId?: string };

  if (!targetUserId || targetUserId === DEMO_USER_ID) {
    return res.status(400).json({ message: "팔로우할 사용자가 올바르지 않습니다." });
  }

  try {
    await connectToDatabase();

    await Promise.all([
      User.findByIdAndUpdate(DEMO_USER_ID, {
        $addToSet: { following: targetUserId }
      }),
      User.findByIdAndUpdate(targetUserId, {
        $addToSet: { followers: DEMO_USER_ID }
      })
    ]);

    return res.status(200).json({
      success: true
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "팔로우 처리에 실패했습니다." });
  }
}
