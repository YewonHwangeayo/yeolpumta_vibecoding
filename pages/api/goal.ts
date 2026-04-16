import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const { hours } = req.body as { hours?: number };

  if (!hours || Number.isNaN(hours) || hours <= 0 || hours > 24) {
    return res.status(400).json({ message: "목표 시간은 1시간 이상 24시간 이하로 입력해 주세요." });
  }

  // Phase 1에서는 목표 시간을 우선 로컬 상태에 반영하고, API는 입력 검증용 진입점으로 둡니다.
  return res.status(200).json({
    dailyGoalSeconds: Math.floor(hours * 60 * 60)
  });
}
