import type { NextApiRequest, NextApiResponse } from "next";
import { FlattenMaps, Types } from "mongoose";

import { DEMO_USER_ID } from "@/lib/demo-data";
import { connectToDatabase } from "@/lib/mongodb";
import { ensureDemoData } from "@/lib/seed";
import { ChatRoom, IChatRoom } from "@/models/ChatRoom";
import { IUser, User } from "@/models/User";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    await connectToDatabase();
    await ensureDemoData();

    if (req.method === "GET") {
      const me = await User.findById(DEMO_USER_ID)
        .select("following")
        .lean<FlattenMaps<IUser> & { _id: Types.ObjectId }>();
      const followList = await User.find({
        _id: { $in: me?.following || [] }
      })
        .select("_id nickname")
        .lean();

      const rooms = (await ChatRoom.find({
        participants: new Types.ObjectId(DEMO_USER_ID)
      }).lean()) as Array<FlattenMaps<IChatRoom> & { _id: Types.ObjectId }>;

      const participantIds = Array.from(
        new Set(
          rooms.flatMap((room) =>
            room.participants.map((participantId: Types.ObjectId) => participantId.toString())
          )
        )
      );

      const users = await User.find({ _id: { $in: participantIds } }).select("_id nickname").lean();
      const userMap = new Map(users.map((user) => [user._id.toString(), user.nickname]));

      return res.status(200).json({
        followList: followList.map((user) => ({
          id: user._id.toString(),
          nickname: user.nickname
        })),
        rooms: rooms.map((room) => {
          const otherParticipantId =
            room.participants
              .find((participantId: Types.ObjectId) => participantId.toString() !== DEMO_USER_ID)
              ?.toString() ||
            DEMO_USER_ID;

          return {
            id: room._id.toString(),
            participant: userMap.get(otherParticipantId) || "알 수 없음",
            messages: room.messages.map((message, index) => ({
              id: index + 1,
              sender: userMap.get(message.senderId.toString()) || "알 수 없음",
              content: message.content,
              isRead: message.isRead
            }))
          };
        }),
        notifications: {
          likes: 12,
          newFollowers: ["집중러버", "야간형공부러"],
          pokes: 3
        }
      });
    }

    if (req.method === "POST") {
      const { targetUserId, content } = req.body as {
        targetUserId?: string;
        content?: string;
      };

      if (!targetUserId || !content?.trim()) {
        return res.status(400).json({ message: "채팅 상대와 메시지를 확인해 주세요." });
      }

      let room = await ChatRoom.findOne({
        participants: {
          $all: [new Types.ObjectId(DEMO_USER_ID), new Types.ObjectId(targetUserId)]
        }
      });

      if (!room) {
        room = await ChatRoom.create({
          participants: [new Types.ObjectId(DEMO_USER_ID), new Types.ObjectId(targetUserId)],
          messages: []
        });
      }

      room.messages.push({
        senderId: new Types.ObjectId(DEMO_USER_ID),
        content: content.trim(),
        isRead: true,
        timestamp: new Date()
      });
      await room.save();

      return res.status(200).json({
        id: room._id.toString(),
        message: "메시지를 전송했습니다."
      });
    }

    return res.status(405).json({ message: "Method not allowed" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "채팅 데이터를 처리하지 못했습니다." });
  }
}
