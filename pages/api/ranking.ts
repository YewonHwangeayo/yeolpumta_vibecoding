import type { NextApiRequest, NextApiResponse } from "next";
import { Types } from "mongoose";

import { DEMO_USER_ID } from "@/lib/demo-data";
import { connectToDatabase } from "@/lib/mongodb";
import { ensureDemoData } from "@/lib/seed";
import { Group } from "@/models/Group";
import { StudySession } from "@/models/StudySession";
import { User } from "@/models/User";

type Period = "day" | "week" | "month";

function getPeriodStart(period: Period) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  if (period === "week") {
    start.setDate(start.getDate() - 6);
  }

  if (period === "month") {
    start.setDate(start.getDate() - 29);
  }

  return start;
}

function getGrassColor(hours: number) {
  if (hours >= 6) {
    return "brown";
  }
  if (hours >= 3) {
    return "orange";
  }
  if (hours > 0) {
    return "yellow";
  }
  return "none";
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    await connectToDatabase();
    await ensureDemoData();

    const period = (req.query.period as Period) || "day";
    const start = getPeriodStart(period);

    const sessions = await StudySession.find({
      startTime: { $gte: start }
    }).lean();

    const users = await User.find({}).select("_id nickname").lean();
    const groups = await Group.find({ typeRanking: true }).lean();

    const personalRows = users
      .map((user) => ({
        id: user._id.toString(),
        nickname: user.nickname,
        seconds: sessions
          .filter((session) => session.userId.toString() === user._id.toString())
          .reduce((sum, session) => sum + session.duration, 0)
      }))
      .sort((a, b) => b.seconds - a.seconds)
      .map((row, index) => ({ ...row, rank: index + 1 }));

    const groupRows = groups
      .map((group) => ({
        id: group._id.toString(),
        name: group.name,
        seconds: sessions
          .filter((session) =>
            group.members.some((memberId: Types.ObjectId) => memberId.toString() === session.userId.toString())
          )
          .reduce((sum, session) => sum + session.duration, 0)
      }))
      .sort((a, b) => b.seconds - a.seconds)
      .map((row, index) => ({ ...row, rank: index + 1 }));

    const grass = Array.from({ length: 14 }, (_, index) => {
      const day = new Date();
      day.setDate(day.getDate() - (13 - index));
      day.setHours(0, 0, 0, 0);

      const nextDay = new Date(day);
      nextDay.setDate(nextDay.getDate() + 1);

      const seconds = sessions
        .filter(
          (session) =>
            session.userId.toString() === DEMO_USER_ID &&
            session.startTime >= day &&
            session.startTime < nextDay
        )
        .reduce((sum, session) => sum + session.duration, 0);

      const hours = Number((seconds / 3600).toFixed(1));

      return {
        day: index + 1,
        hours,
        color: getGrassColor(hours)
      };
    });

    const myRank = personalRows.find((user) => user.id === DEMO_USER_ID)?.rank || null;

    return res.status(200).json({
      personal: personalRows,
      group: groupRows,
      grass,
      myRank
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "랭킹 데이터를 불러오지 못했습니다." });
  }
}
