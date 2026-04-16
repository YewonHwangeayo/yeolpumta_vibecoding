import type { NextApiRequest, NextApiResponse } from "next";
import { FlattenMaps, Types } from "mongoose";

import { connectToDatabase } from "@/lib/mongodb";
import { DEMO_USER_ID } from "@/lib/demo-data";
import { ensureDemoData } from "@/lib/seed";
import { StudySession } from "@/models/StudySession";
import { IUser, User } from "@/models/User";

function getTodayBounds() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  return { start, end };
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    await connectToDatabase();
    await ensureDemoData();

    const currentUser = await User.findById(DEMO_USER_ID).lean<FlattenMaps<IUser> & { _id: Types.ObjectId }>();
    const followingIds =
      currentUser?.following?.map((item: Types.ObjectId) => item.toString()) || [];

    const following = await User.find({ _id: { $in: followingIds } })
      .select("_id nickname email isStudying totalStudyTime")
      .lean();

    const { start, end } = getTodayBounds();
    const todaySessions = await StudySession.find({
      userId: new Types.ObjectId(DEMO_USER_ID),
      startTime: { $gte: start, $lt: end }
    }).lean();

    const subjectTotalsMap = new Map<string, number>();

    for (const session of todaySessions) {
      const current = subjectTotalsMap.get(session.subjectName) || 0;
      subjectTotalsMap.set(session.subjectName, current + session.duration);
    }

    const subjects = Array.from(subjectTotalsMap.entries()).map(([name, seconds]) => ({
      id: name,
      name,
      seconds
    }));

    return res.status(200).json({
      currentUser: {
        id: currentUser?._id?.toString(),
        nickname: currentUser?.nickname || "열공러",
        email: currentUser?.email || "me@example.com",
        totalStudyTime: currentUser?.totalStudyTime || 0
      },
      following: following.map((user) => ({
        id: user._id.toString(),
        nickname: user.nickname,
        email: user.email,
        isStudying: user.isStudying,
        totalStudyTime: user.totalStudyTime,
        isFollowing: true
      })),
      dashboard: {
        dailyGoalSeconds: 4 * 60 * 60,
        totalSeconds: subjects.reduce((sum, subject) => sum + subject.seconds, 0),
        subjects
      }
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "초기 데이터를 불러오지 못했습니다." });
  }
}
