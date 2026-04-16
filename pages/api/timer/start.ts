import type { NextApiRequest, NextApiResponse } from "next";

import { connectToDatabase } from "@/lib/mongodb";
import { DEMO_USER_ID } from "@/lib/demo-data";
import { User } from "@/models/User";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const { subjectName } = req.body as { subjectName?: string };

  if (!subjectName || !subjectName.trim()) {
    return res.status(400).json({ message: "타이머를 시작할 과목을 선택해 주세요." });
  }

  try {
    await connectToDatabase();
    await User.findByIdAndUpdate(DEMO_USER_ID, { isStudying: true });

    // 실제 세션 저장은 stop 시점에 duration과 함께 저장합니다.
    return res.status(200).json({
      startedAt: new Date().toISOString(),
      isStudying: true
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "타이머 시작에 실패했습니다." });
  }
}
