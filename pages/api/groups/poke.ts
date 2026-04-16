import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const { memberNickname, message } = req.body as {
    memberNickname?: string;
    message?: string;
  };

  if (!memberNickname || !message?.trim()) {
    return res.status(400).json({ message: "깨우기 대상과 문구를 확인해 주세요." });
  }

  // Phase 2에서는 깨우기 연출을 우선 제공하고, 이후 실시간/알림 연동으로 확장합니다.
  return res.status(200).json({
    success: true,
    message: `${memberNickname}님에게 깨우기를 보냈습니다.`
  });
}
