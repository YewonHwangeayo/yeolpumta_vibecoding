import { useMemo, useState } from "react";

import AppShell from "@/components/AppShell";

const personalRanking = {
  day: [
    { rank: 1, nickname: "행정법장인", seconds: 26280 },
    { rank: 2, nickname: "열공러", seconds: 21140 },
    { rank: 3, nickname: "미라클모닝", seconds: 19850 },
    { rank: 4, nickname: "문제풀이러", seconds: 17720 },
    { rank: 5, nickname: "영단어수집가", seconds: 15110 }
  ],
  week: [
    { rank: 1, nickname: "열공러", seconds: 132840 },
    { rank: 2, nickname: "행정법장인", seconds: 129300 },
    { rank: 3, nickname: "미라클모닝", seconds: 120040 },
    { rank: 4, nickname: "문제풀이러", seconds: 114500 },
    { rank: 5, nickname: "영단어수집가", seconds: 108020 }
  ],
  month: [
    { rank: 1, nickname: "열공러", seconds: 552840 },
    { rank: 2, nickname: "행정법장인", seconds: 549300 },
    { rank: 3, nickname: "미라클모닝", seconds: 521040 },
    { rank: 4, nickname: "문제풀이러", seconds: 503500 },
    { rank: 5, nickname: "영단어수집가", seconds: 498020 }
  ]
};

const groupRanking = {
  day: [
    { rank: 1, name: "새벽 집중반", seconds: 73380 },
    { rank: 2, name: "행정법 합격반", seconds: 65520 },
    { rank: 3, name: "주말 공시 스터디", seconds: 60110 }
  ],
  week: [
    { rank: 1, name: "행정법 합격반", seconds: 413520 },
    { rank: 2, name: "새벽 집중반", seconds: 409880 },
    { rank: 3, name: "주말 공시 스터디", seconds: 378110 }
  ],
  month: [
    { rank: 1, name: "행정법 합격반", seconds: 1713520 },
    { rank: 2, name: "새벽 집중반", seconds: 1689880 },
    { rank: 3, name: "주말 공시 스터디", seconds: 1548110 }
  ]
};

const grassHours = [1, 0, 2.5, 4.2, 6.8, 5.1, 0, 3.2, 6.5, 7.1, 2.4, 1.3, 0, 6.1];

function formatSeconds(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);

  return `${hours}시간 ${minutes}분`;
}

function getGrassColor(hours: number) {
  if (hours >= 6) {
    return "bg-amber-800";
  }

  if (hours >= 3) {
    return "bg-orange-400";
  }

  if (hours > 0) {
    return "bg-yellow-300";
  }

  return "bg-[#fffdfb]";
}

export default function RankingPage() {
  const [rankingType, setRankingType] = useState<"personal" | "group">("personal");
  const [period, setPeriod] = useState<"day" | "week" | "month">("day");

  const rows = useMemo(() => {
    return rankingType === "personal" ? personalRanking[period] : groupRanking[period];
  }, [period, rankingType]);

  return (
    <AppShell
      title="공부시간 랭킹"
      description="개인과 그룹 공부시간 랭킹, 월간 리워드 강조, 잔디형 학습 캘린더까지 한 화면에서 확인할 수 있습니다."
      eyebrow="Phase 3 Ranking"
    >
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="space-y-6">
          <div className="border border-[#efe7dc] bg-white px-5 py-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm text-slate-500">랭킹 구분</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-800">리더보드</h2>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setRankingType("personal")}
                  className={`px-4 py-2 text-sm font-semibold font-medium ${
                    rankingType === "personal"
                      ? "bg-slate-900 text-slate-800"
                      : "border border-[#efe7dc] bg-[#fffdfb] text-slate-600"
                  }`}
                >
                  개인 랭킹
                </button>
                <button
                  type="button"
                  onClick={() => setRankingType("group")}
                  className={`px-4 py-2 text-sm font-semibold font-medium ${
                    rankingType === "group"
                      ? "bg-slate-900 text-slate-800"
                      : "border border-[#efe7dc] bg-[#fffdfb] text-slate-600"
                  }`}
                >
                  그룹 랭킹
                </button>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {[
                { id: "day", label: "하루" },
                { id: "week", label: "일주일" },
                { id: "month", label: "한 달" }
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPeriod(item.id as "day" | "week" | "month")}
                  className={`px-4 py-2 text-sm font-semibold ${
                    period === item.id ? "bg-slate-900 text-white" : "border border-[#efe7dc] bg-[#fffdfb] text-slate-600"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="mt-6 space-y-3">
              {rows.map((row) => {
                const isTopFive = row.rank <= 5;
                const label = "nickname" in row ? row.nickname : row.name;

                return (
                  <div
                    key={`${period}-${row.rank}-${label}`}
                    className="flex items-center justify-between border border-[#efe7dc] bg-[#fffdfb] px-5 py-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-lg font-semibold text-slate-700">
                        {row.rank}
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">{label}</p>
                        <p className="mt-1 text-sm text-slate-500">{formatSeconds(row.seconds)}</p>
                      </div>
                    </div>

                    {isTopFive ? (
                      <span className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white">
                        crown
                      </span>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border border-[#efe7dc] bg-white px-5 py-5">
            <p className="text-sm text-slate-500">월간 리워드</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-800">1~5위 보상 영역</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {[1, 2, 3, 4, 5].map((rank) => (
                <div
                  key={rank}
                  className="rounded-2xl border border border-[#efe7dc] bg-[#fffdfb] p-4 text-center"
                >
                  <p className="text-sm text-slate-500">{rank}위</p>
                  <p className="mt-2 text-lg font-semibold text-slate-800">선물 지급</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <div className="border border-[#efe7dc] bg-white px-5 py-5">
            <p className="text-sm text-slate-500">캘린더 뷰</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-800">잔디 심기</h2>
            <p className="mt-2 text-sm text-slate-500">
              `0~3시간` 노란색, `3~6시간` 주황색, `6시간 이상` 갈색 조건을 그대로 반영했습니다.
            </p>

            <div className="mt-6 grid grid-cols-7 gap-3">
              {grassHours.map((hours, index) => (
                <div
                  key={`${index}-${hours}`}
                  className="group flex flex-col items-center gap-2"
                >
                  <div
                    className={`h-11 w-11 rounded-xl border border-[#f3ede3] ${getGrassColor(hours)}`}
                    title={`${index + 1}일 - ${hours}시간`}
                  />
                  <span className="text-xs text-slate-500 group-hover:text-slate-300">
                    {index + 1}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="border border-[#efe7dc] bg-white px-5 py-5">
            <p className="text-sm text-slate-500">내 위치</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-800">현재 학습 순위</h2>
            <div className="mt-5 rounded-[1.5rem] bg-[#fffdfb] p-5">
              <p className="text-sm text-slate-500">이번 달 개인 랭킹</p>
              <p className="mt-2 text-4xl font-semibold text-slate-800">1위</p>
              <p className="mt-2 text-sm text-slate-600">
                이번 달 1~5위 리워드 대상입니다. 공부 페이스를 유지해 보세요.
              </p>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
