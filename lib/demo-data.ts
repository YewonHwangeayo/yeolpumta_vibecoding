export const DEMO_USER_ID = "680000000000000000000001";

export const demoUsers = [
  {
    _id: DEMO_USER_ID,
    email: "me@example.com",
    nickname: "열공러",
    role: "user",
    followers: [],
    following: [],
    totalStudyTime: 0,
    isStudying: false
  },
  {
    _id: "680000000000000000000002",
    email: "mira@example.com",
    nickname: "미라클모닝",
    role: "user",
    followers: [],
    following: [],
    totalStudyTime: 14200,
    isStudying: true
  },
  {
    _id: "680000000000000000000003",
    email: "rookie@example.com",
    nickname: "문제풀이러",
    role: "user",
    followers: [],
    following: [],
    totalStudyTime: 8200,
    isStudying: false
  },
  {
    _id: "680000000000000000000004",
    email: "admin@example.com",
    nickname: "관리자",
    role: "admin",
    followers: [],
    following: [],
    totalStudyTime: 17600,
    isStudying: false
  }
] as const;
