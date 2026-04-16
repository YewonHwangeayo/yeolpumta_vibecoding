import { useMemo, useState } from "react";

import AppShell from "@/components/AppShell";

const posts = [
  {
    id: 1,
    role: "admin",
    category: "공지",
    title: "4월 공부 랭킹 이벤트 안내",
    content: "이번 달 1~5위는 특별 리워드가 지급됩니다. 랭킹 조건을 확인해 주세요.",
    author: "관리자",
    likesCount: 42,
    comments: 8
  },
  {
    id: 2,
    role: "user",
    category: "고민",
    title: "집중이 안 될 때 다들 어떻게 버티세요?",
    content: "점심 이후에 집중력이 떨어질 때 루틴을 어떻게 잡는지 궁금합니다.",
    author: "열공러",
    likesCount: 17,
    comments: 5
  },
  {
    id: 3,
    role: "user",
    category: "스터디 모집",
    title: "행정법 스터디 모집합니다",
    content: "평일 저녁 9시부터 11시까지 같이 달릴 분 구합니다.",
    author: "행정법장인",
    likesCount: 24,
    comments: 11
  }
];

const comments = [
  { id: 1, author: "미라클모닝", content: "저는 25분 타이머로 쪼개서 다시 시작해요." },
  { id: 2, author: "문제풀이러", content: "산책 5분 하고 돌아오면 좀 낫더라고요." }
];

export default function CommunityPage() {
  const [selectedCategory, setSelectedCategory] = useState("전체");
  const [selectedPostId, setSelectedPostId] = useState<number>(posts[0].id);
  const [profileModalUser, setProfileModalUser] = useState("");

  const filteredPosts = useMemo(() => {
    if (selectedCategory === "전체") {
      return posts;
    }

    return posts.filter((post) => post.category === selectedCategory);
  }, [selectedCategory]);

  const selectedPost =
    filteredPosts.find((post) => post.id === selectedPostId) ||
    posts.find((post) => post.id === selectedPostId) ||
    posts[0];

  return (
    <AppShell
      title="커뮤니티"
      description="공지, 고민, 스터디 모집 게시판을 분리해 탐색할 수 있고, 좋아요/댓글/프로필 팝업 흐름을 미리 확인할 수 있습니다."
      eyebrow="Phase 4 Community"
    >
      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <section className="space-y-6">
          <div className="border border-[#efe7dc] bg-white px-5 py-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">게시판 카테고리</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-800">글 목록</h2>
              </div>
              <button
                type="button"
                className="bg-slate-900 px-4 py-2 text-sm font-medium text-white"
              >
                글쓰기
              </button>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {["전체", "공지", "고민", "스터디 모집"].map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 text-sm font-semibold ${
                    selectedCategory === category
                      ? "bg-slate-900 text-white"
                      : "border border-[#efe7dc] bg-[#fffdfb] text-slate-600"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="mt-6 space-y-3">
              {filteredPosts.map((post) => (
                <button
                  key={post.id}
                  type="button"
                  onClick={() => setSelectedPostId(post.id)}
                  className={`w-full border px-4 py-4 text-left transition ${
                    selectedPost.id === post.id
                      ? "border-slate-300 bg-slate-100"
                      : "border-[#efe7dc] bg-[#fffdfb] hover:bg-[#fffaf6]"
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs">
                    <span className="bg-[#fffdfb] px-3 py-1 text-slate-600 border border-[#efe7dc]">
                      {post.category}
                    </span>
                    <span className="bg-[#fffdfb] px-3 py-1 text-slate-600 border border-[#efe7dc]">
                      {post.role === "admin" ? "Admin" : "User"}
                    </span>
                  </div>
                  <p className="mt-3 text-lg font-semibold text-slate-800">{post.title}</p>
                  <p className="mt-2 line-clamp-2 text-sm text-slate-500">{post.content}</p>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <div className="border border-[#efe7dc] bg-white px-5 py-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="bg-slate-100 px-3 py-1 text-slate-700">
                    {selectedPost.category}
                  </span>
                  <span className="bg-[#fffdfb] px-3 py-1 text-slate-600 border border-[#efe7dc]">
                    {selectedPost.role === "admin" ? "공지 권한" : "일반 사용자"}
                  </span>
                </div>
                <h2 className="mt-3 text-2xl font-semibold text-slate-800">{selectedPost.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setProfileModalUser(selectedPost.author)}
                className="border border-[#efe7dc] bg-[#fffdfb] px-4 py-2 text-sm text-slate-700"
              >
                {selectedPost.author}
              </button>
            </div>

            <p className="mt-5 leading-7 text-slate-200">{selectedPost.content}</p>
            

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                className="bg-slate-900 px-4 py-2 text-sm font-medium text-white"
              >
                좋아요 {selectedPost.likesCount}
              </button>
              <button
                type="button"
                className="border border-[#efe7dc] bg-[#fffdfb] px-4 py-2 text-sm font-medium text-slate-700"
              >
                댓글 {selectedPost.comments}
              </button>
            </div>
          </div>

          <div className="border border-[#efe7dc] bg-white px-5 py-5">
            <p className="text-sm text-slate-500">댓글</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-800">댓글 작성 및 상호작용</h2>

            <div className="mt-5 space-y-3">
              {comments.map((comment) => (
                <div
                  key={comment.id}
                  className="border border-[#efe7dc] bg-[#fffdfb] p-4"
                >
                  <button
                    type="button"
                    onClick={() => setProfileModalUser(comment.author)}
                    className="font-medium text-slate-700"
                  >
                    {comment.author}
                  </button>
                  <p className="mt-2 text-sm text-slate-600">{comment.content}</p>
                </div>
              ))}
            </div>

            <div className="mt-5">
              <textarea
                rows={4}
                placeholder="댓글을 입력해 보세요."
                className="w-full border border-[#ece5da] bg-white px-4 py-3 text-slate-800 outline-none transition focus:border-[#cbd5e1]"
              />
              <button
                type="button"
                className="mt-3 bg-slate-900 px-4 py-3 font-medium text-white"
              >
                댓글 등록
              </button>
            </div>
          </div>
        </section>
      </div>

      {profileModalUser ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-md border border-[#efe7dc] bg-white p-8 text-center">
            <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Profile Popup</p>
            <h2 className="mt-3 text-2xl font-semibold text-slate-800">{profileModalUser}</h2>
            <p className="mt-4 text-sm text-slate-500">
              PRD 요구사항에 맞춰 닉네임 클릭 시 프로필 팝업이 뜨는 흐름을 우선 구현했습니다.
            </p>
            <button
              type="button"
              onClick={() => setProfileModalUser("")}
              className="mt-6 rounded-full bg-orange-500 px-5 py-3 font-medium text-slate-800"
            >
              닫기
            </button>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}
