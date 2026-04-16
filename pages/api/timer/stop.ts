import type { NextApiRequest, NextApiResponse } from "next";
import { Types } from "mongoose";

import { connectToDatabase } from "@/lib/mongodb";
import { DEMO_USER_ID } from "@/lib/demo-data";
import { StudySession } from "@/models/StudySession";
import { User } from "@/models/User";

function isValidDateString(value: string) {
  return !Number.isNaN(new Date(value).getTime());
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const { subjectName, startedAt } = req.body as {
    subjectName?: string;
    startedAt?: string;
  };

  if (!subjectName || !startedAt || !isValidDateString(startedAt)) {
    return res.status(400).json({ message: "타이머 종료 정보가 올바르지 않습니다." });
  }

  try {
    await connectToDatabase();

    const start = new Date(startedAt);
    const end = new Date();
    const duration = Math.max(0, Math.floor((end.getTime() - start.getTime()) / 1000));

    await StudySession.create({
      userId: new Types.ObjectId(DEMO_USER_ID),
      subjectName: subjectName.trim(),
      startTime: start,
      endTime: end,
      duration
    });

    await User.findByIdAndUpdate(DEMO_USER_ID, {
      isStudying: false,
      $inc: { totalStudyTime: duration }
    });

    return res.status(200).json({
      duration,
      endedAt: end.toISOString(),
      isStudying: false
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "타이머 종료에 실패했습니다." });
  }
}
