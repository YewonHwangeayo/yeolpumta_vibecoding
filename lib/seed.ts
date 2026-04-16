import { Types } from "mongoose";

import { DEMO_USER_ID, demoUsers } from "@/lib/demo-data";
import { ChatRoom } from "@/models/ChatRoom";
import { Group } from "@/models/Group";
import { Post } from "@/models/Post";
import { StudySession } from "@/models/StudySession";
import { User } from "@/models/User";

const userIds = {
  me: DEMO_USER_ID,
  mira: "680000000000000000000002",
  rookie: "680000000000000000000003",
  admin: "680000000000000000000004"
} as const;

function createStudyDate(dayOffset: number, hour: number, minute: number) {
  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  date.setDate(date.getDate() - dayOffset);
  return date;
}

export async function ensureDemoData() {
  for (const user of demoUsers) {
    await User.findByIdAndUpdate(
      user._id,
      {
        $set: {
          email: user.email,
          nickname: user.nickname,
          role: user.role,
          totalStudyTime: user.totalStudyTime,
          isStudying: user.isStudying
        }
      },
      {
        new: true,
        upsert: true
      }
    );
  }

  await User.findByIdAndUpdate(userIds.me, {
    $addToSet: {
      following: {
        $each: [new Types.ObjectId(userIds.mira), new Types.ObjectId(userIds.rookie)]
      }
    }
  });
  await User.findByIdAndUpdate(userIds.mira, {
    $addToSet: { followers: new Types.ObjectId(userIds.me) }
  });
  await User.findByIdAndUpdate(userIds.rookie, {
    $addToSet: { followers: new Types.ObjectId(userIds.me) }
  });

  const sessionCount = await StudySession.countDocuments();
  if (sessionCount === 0) {
    await StudySession.insertMany([
      {
        userId: new Types.ObjectId(userIds.me),
        subjectName: "수학",
        startTime: createStudyDate(0, 8, 0),
        endTime: createStudyDate(0, 9, 30),
        duration: 5400
      },
      {
        userId: new Types.ObjectId(userIds.me),
        subjectName: "영어",
        startTime: createStudyDate(0, 10, 0),
        endTime: createStudyDate(0, 11, 20),
        duration: 4800
      },
      {
        userId: new Types.ObjectId(userIds.me),
        subjectName: "행정법",
        startTime: createStudyDate(1, 20, 0),
        endTime: createStudyDate(1, 22, 0),
        duration: 7200
      },
      {
        userId: new Types.ObjectId(userIds.me),
        subjectName: "행정법",
        startTime: createStudyDate(2, 7, 0),
        endTime: createStudyDate(2, 8, 10),
        duration: 4200
      },
      {
        userId: new Types.ObjectId(userIds.me),
        subjectName: "영어",
        startTime: createStudyDate(4, 19, 0),
        endTime: createStudyDate(4, 21, 0),
        duration: 7200
      },
      {
        userId: new Types.ObjectId(userIds.mira),
        subjectName: "국어",
        startTime: createStudyDate(0, 6, 0),
        endTime: createStudyDate(0, 8, 0),
        duration: 7200
      },
      {
        userId: new Types.ObjectId(userIds.mira),
        subjectName: "영어",
        startTime: createStudyDate(1, 6, 0),
        endTime: createStudyDate(1, 8, 20),
        duration: 8400
      },
      {
        userId: new Types.ObjectId(userIds.rookie),
        subjectName: "문제풀이",
        startTime: createStudyDate(0, 13, 0),
        endTime: createStudyDate(0, 14, 15),
        duration: 4500
      },
      {
        userId: new Types.ObjectId(userIds.rookie),
        subjectName: "오답노트",
        startTime: createStudyDate(3, 20, 0),
        endTime: createStudyDate(3, 21, 10),
        duration: 4200
      }
    ]);
  }

  const groupCount = await Group.countDocuments();
  if (groupCount === 0) {
    await Group.insertMany([
      {
        name: "새벽 집중반",
        members: [
          new Types.ObjectId(userIds.me),
          new Types.ObjectId(userIds.mira),
          new Types.ObjectId(userIds.rookie)
        ],
        typeAuth: true,
        typeRanking: true
      },
      {
        name: "주말 공시 스터디",
        members: [new Types.ObjectId(userIds.me), new Types.ObjectId(userIds.rookie)],
        typeAuth: false,
        typeRanking: false
      }
    ]);
  }

  const postCount = await Post.countDocuments();
  if (postCount === 0) {
    await Post.insertMany([
      {
        authorId: new Types.ObjectId(userIds.admin),
        category: "공지",
        title: "4월 공부 랭킹 이벤트 안내",
        content: "이번 달 1~5위는 특별 리워드가 지급됩니다. 랭킹 조건을 확인해 주세요.",
        likesCount: 42,
        likedBy: [new Types.ObjectId(userIds.me)],
        comments: [
          {
            authorId: new Types.ObjectId(userIds.mira),
            content: "이벤트 기대됩니다.",
            createdAt: new Date()
          }
        ]
      },
      {
        authorId: new Types.ObjectId(userIds.me),
        category: "고민",
        title: "집중이 안 될 때 다들 어떻게 버티세요?",
        content: "점심 이후에 집중력이 떨어질 때 루틴을 어떻게 잡는지 궁금합니다.",
        likesCount: 17,
        likedBy: [new Types.ObjectId(userIds.rookie)],
        comments: [
          {
            authorId: new Types.ObjectId(userIds.mira),
            content: "저는 25분 단위로 쪼개서 다시 시작해요.",
            createdAt: new Date()
          },
          {
            authorId: new Types.ObjectId(userIds.rookie),
            content: "짧게 산책하고 돌아오면 괜찮더라고요.",
            createdAt: new Date()
          }
        ]
      },
      {
        authorId: new Types.ObjectId(userIds.mira),
        category: "스터디 모집",
        title: "행정법 스터디 모집합니다",
        content: "평일 저녁 9시부터 11시까지 같이 달릴 분 구합니다.",
        likesCount: 24,
        likedBy: [new Types.ObjectId(userIds.me)],
        comments: []
      }
    ]);
  }

  const roomCount = await ChatRoom.countDocuments();
  if (roomCount === 0) {
    await ChatRoom.insertMany([
      {
        participants: [new Types.ObjectId(userIds.me), new Types.ObjectId(userIds.mira)],
        messages: [
          {
            senderId: new Types.ObjectId(userIds.mira),
            content: "오늘도 새벽반 달릴까요?",
            isRead: true,
            timestamp: new Date()
          },
          {
            senderId: new Types.ObjectId(userIds.me),
            content: "좋아요. 6시에 시작할게요.",
            isRead: true,
            timestamp: new Date()
          }
        ]
      },
      {
        participants: [new Types.ObjectId(userIds.me), new Types.ObjectId(userIds.rookie)],
        messages: [
          {
            senderId: new Types.ObjectId(userIds.rookie),
            content: "모의고사 풀었어요?",
            isRead: false,
            timestamp: new Date()
          },
          {
            senderId: new Types.ObjectId(userIds.rookie),
            content: "끝나면 같이 오답 정리해요.",
            isRead: false,
            timestamp: new Date()
          }
        ]
      }
    ]);
  }
}
