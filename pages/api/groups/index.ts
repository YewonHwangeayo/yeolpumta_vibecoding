import type { NextApiRequest, NextApiResponse } from "next";
import { Types } from "mongoose";

import { DEMO_USER_ID } from "@/lib/demo-data";
import { connectToDatabase } from "@/lib/mongodb";
import { ensureDemoData } from "@/lib/seed";
import { Group } from "@/models/Group";
import { StudySession } from "@/models/StudySession";
import { User } from "@/models/User";

function getTodayBounds() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    await connectToDatabase();
    await ensureDemoData();

    if (req.method === "GET") {
      const me = await User.findById(DEMO_USER_ID).select("following").lean();
      const followedFriends = await User.find({
        _id: { $in: me?.following || [] }
      })
        .select("_id nickname")
        .lean();

      const groups = await Group.find({
        members: new Types.ObjectId(DEMO_USER_ID)
      })
        .populate("members", "nickname isStudying")
        .lean();

      const { start, end } = getTodayBounds();
      const sessions = await StudySession.find({
        startTime: { $gte: start, $lt: end }
      }).lean();

      const groupPayload = groups.map((group) => ({
        id: group._id.toString(),
        name: group.name,
        memberCount: group.members.length,
        typeAuth: group.typeAuth,
        typeRanking: group.typeRanking,
        members: group.members.map((member: { _id: Types.ObjectId; nickname: string; isStudying: boolean }) => ({
          id: member._id.toString(),
          nickname: member.nickname,
          isStudying: member.isStudying,
          todaySeconds: sessions
            .filter((session) => session.userId.toString() === member._id.toString())
            .reduce((sum, session) => sum + session.duration, 0)
        }))
      }));

      return res.status(200).json({
        followedFriends: followedFriends.map((friend) => ({
          id: friend._id.toString(),
          nickname: friend.nickname
        })),
        groups: groupPayload
      });
    }

    if (req.method === "POST") {
      const { name, memberIds, typeAuth, typeRanking } = req.body as {
        name?: string;
        memberIds?: string[];
        typeAuth?: boolean;
        typeRanking?: boolean;
      };

      if (!name?.trim()) {
        return res.status(400).json({ message: "그룹명을 입력해 주세요." });
      }

      if (!memberIds || memberIds.length < 1 || memberIds.length > 99) {
        return res
          .status(400)
          .json({ message: "팔로우한 친구를 1명 이상 99명 이하로 선택해 주세요." });
      }

      const group = await Group.create({
        name: name.trim(),
        members: [new Types.ObjectId(DEMO_USER_ID), ...memberIds.map((id) => new Types.ObjectId(id))],
        typeAuth: Boolean(typeAuth),
        typeRanking: Boolean(typeRanking)
      });

      return res.status(201).json({
        id: group._id.toString(),
        message: "새 그룹이 생성되었습니다."
      });
    }

    return res.status(405).json({ message: "Method not allowed" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "그룹 데이터를 처리하지 못했습니다." });
  }
}
