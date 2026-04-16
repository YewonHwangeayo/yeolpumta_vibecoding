import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const { name } = req.body as { name?: string };

  if (!name || !name.trim()) {
    return res.status(400).json({ message: "과목명을 입력해 주세요." });
  }

  return res.status(200).json({
    subject: {
      id: name.trim(),
      name: name.trim(),
      seconds: 0
    }
  });
}
