import Head from "next/head";
import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";

import { useTimerStore } from "@/store/timerStore";

type Friend = {
  id: string;
  nickname: string;
  email: string;
  totalStudyTime: number;
  isStudying: boolean;
  isFollowing?: boolean;
};

function formatSeconds(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600)
    .toString()
    .padStart(2, "0");
  const minutes = Math.floor((totalSeconds % 3600) / 60)
    .toString()
    .padStart(2, "0");
  const seconds = Math.floor(totalSeconds % 60)
    .toString()
    .padStart(2, "0");

  return `${hours}:${minutes}:${seconds}`;
}

function formatGoal(hoursInSeconds: number) {
  return `${Math.floor(hoursInSeconds / 3600)}시간`;
}

export default function HomePage() {
  const {
    dailyGoalSeconds,
    selectedSubjectId,
    isRunning,
    startedAt,
    totalSeconds,
    subjects,
    escapedWhileRunning,
    setGoal,
    addSubject,
    selectSubject,
    startTimer,
    stopTimer,
    tick,
    markEscaped,
    closeEscapeModal,
    syncFromServer
  } = useTimerStore();

  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [bootError, setBootError] = useState("");
  const [nickname, setNickname] = useState("열공러");
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [goalHours, setGoalHours] = useState("4");
  const [subjectName, setSubjectName] = useState("");
  const [friends, setFriends] = useState<Friend[]>([]);
  const [searchResults, setSearchResults] = useState<Friend[]>([]);
  const [friendSearchKeyword, setFriendSearchKeyword] = useState("");
  const [friendPanelOpen, setFriendPanelOpen] = useState(false);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [actionMessage, setActionMessage] = useState("");

  const selectedSubject = subjects.find((subject) => subject.id === selectedSubjectId) || null;
  const remainingSeconds = Math.max(dailyGoalSeconds - totalSeconds, 0);
  const progressPercent = useMemo(() => {
    if (dailyGoalSeconds === 0) {
      return 0;
    }

    return Math.min((totalSeconds / dailyGoalSeconds) * 100, 100);
  }, [dailyGoalSeconds, totalSeconds]);

  useEffect(() => {
    async function bootstrapPage() {
      try {
        const response = await fetch("/api/bootstrap");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "초기 로딩 실패");
        }

        setNickname(data.currentUser.nickname);
        setFriends(data.following || []);
        syncFromServer(data.dashboard);
      } catch (error) {
        setBootError(
          error instanceof Error ? error.message : "초기 데이터를 불러오지 못했습니다."
        );
      } finally {
        setIsBootstrapping(false);
      }
    }

    // 페이지 최초 진입 시 서버 시드 데이터와 오늘 공부 기록을 한 번에 가져옵니다.
    bootstrapPage();
  }, [syncFromServer]);

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    // 타이머는 클라이언트에서 1초마다 증가시켜 사용자가 즉시 변화를 체감하도록 합니다.
    const interval = window.setInterval(() => {
      tick();
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isRunning, tick]);

  useEffect(() => {
    const handleEscapeAttempt = () => {
      // PRD의 anti-cheat 요구사항을 그대로 반영해, 공부 중 화면을 벗어나면 즉시 경고 모달을 띄웁니다.
      if (isRunning && (document.hidden || !document.hasFocus())) {
        markEscaped();
      }
    };

    document.addEventListener("visibilitychange", handleEscapeAttempt);
    window.addEventListener("blur", handleEscapeAttempt);

    return () => {
      document.removeEventListener("visibilitychange", handleEscapeAttempt);
      window.removeEventListener("blur", handleEscapeAttempt);
    };
  }, [isRunning, markEscaped]);

  async function handleGoalSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const hours = Number(goalHours);

    const response = await fetch("/api/goal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hours })
    });

    const data = await response.json();

    if (!response.ok) {
      setActionMessage(data.message || "목표 시간을 저장하지 못했습니다.");
      return;
    }

    setGoal(data.dailyGoalSeconds);
    setGoalModalOpen(false);
    setActionMessage("오늘 목표 시간이 반영되었습니다.");
  }

  async function handleAddSubject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmed = subjectName.trim();

    if (!trimmed) {
      setActionMessage("과목명을 입력해 주세요.");
      return;
    }

    const response = await fetch("/api/subjects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: trimmed })
    });
    const data = await response.json();

    if (!response.ok) {
      setActionMessage(data.message || "과목을 추가하지 못했습니다.");
      return;
    }

    addSubject(data.subject.name);
    setSubjectName("");
    setActionMessage(`${data.subject.name} 과목이 추가되었습니다.`);
  }

  async function handleStart() {
    if (!selectedSubject) {
      setActionMessage("먼저 공부할 과목을 선택해 주세요.");
      return;
    }

    const response = await fetch("/api/timer/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subjectName: selectedSubject.name })
    });
    const data = await response.json();

    if (!response.ok) {
      setActionMessage(data.message || "타이머를 시작하지 못했습니다.");
      return;
    }

    startTimer(data.startedAt);
    setActionMessage(`${selectedSubject.name} 공부를 시작했습니다.`);
  }

  async function handleStop() {
    if (!selectedSubject || !startedAt) {
      setActionMessage("현재 진행 중인 타이머 정보가 없습니다.");
      return;
    }

    const response = await fetch("/api/timer/stop", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subjectName: selectedSubject.name,
        startedAt
      })
    });
    const data = await response.json();

    if (!response.ok) {
      setActionMessage(data.message || "타이머를 정지하지 못했습니다.");
      return;
    }

    stopTimer();
    setActionMessage(`${selectedSubject.name} 공부를 ${data.duration}초 기록했습니다.`);
  }

  async function handleSearchFriends(keyword = friendSearchKeyword) {
    setLoadingSearch(true);

    try {
      const response = await fetch(`/api/users/search?q=${encodeURIComponent(keyword)}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "사용자 검색 실패");
      }

      setSearchResults(data.users);
    } catch (error) {
      setActionMessage(error instanceof Error ? error.message : "사용자 검색에 실패했습니다.");
    } finally {
      setLoadingSearch(false);
    }
  }

  async function handleFollow(targetUserId: string) {
    const response = await fetch("/api/users/follow", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetUserId })
    });
    const data = await response.json();

    if (!response.ok) {
      setActionMessage(data.message || "팔로우에 실패했습니다.");
      return;
    }

    setSearchResults((prev) =>
      prev.map((user) => (user.id === targetUserId ? { ...user, isFollowing: true } : user))
    );

    const addedFriend = searchResults.find((user) => user.id === targetUserId);
    if (addedFriend) {
      setFriends((prev) =>
        prev.some((friend) => friend.id === addedFriend.id) ? prev : [...prev, addedFriend]
      );
    }

    setActionMessage("팔로우가 완료되었습니다.");
  }

  if (isBootstrapping) {
    return (
      <main className="flex min-h-screen items-center justify-center text-slate-200">
        초기 데이터를 불러오는 중입니다...
      </main>
    );
  }

  return (
    <>
      <Head>
        <title>열품타 소셜 스터디</title>
        <meta
          name="description"
          content="실시간 공부 타이머와 화면 이탈 방지 기능을 갖춘 소셜 스터디 플랫폼"
        />
      </Head>

      <main className="min-h-screen bg-[#f6f4ef]">
        <section className="mx-auto min-h-screen max-w-6xl overflow-hidden bg-white shadow-[0_10px_40px_rgba(15,23,42,0.08)]">
          <div className="flex flex-col gap-6 lg:flex-row">
            <div className="flex-1">
              <header className="bg-slate-900 px-5 py-6 text-white sm:px-7">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="text-sm uppercase tracking-[0.4em] text-white/70">
                    Social Study Tracker
                    </p>
                    <h1 className="mt-2 text-3xl font-bold">{nickname}</h1>
                    <p className="mt-2 text-sm text-white/85">
                      과목별 공부시간을 측정하고, 화면 이탈을 막아 집중을 유지해 보세요.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setGoalModalOpen(true)}
                      className="bg-white/10 px-4 py-2 text-sm font-semibold text-white"
                    >
                      목표 {formatGoal(dailyGoalSeconds)}
                    </button>
                    <Link href="/ranking" className="bg-white px-4 py-2 text-sm font-semibold text-slate-900">
                      랭킹
                    </Link>
                    <Link href="/group" className="bg-white/10 px-4 py-2 text-sm font-semibold text-white">
                      그룹
                    </Link>
                    <Link href="/community" className="bg-white/10 px-4 py-2 text-sm font-semibold text-white">
                      커뮤니티
                    </Link>
                    <Link href="/chat" className="bg-white/10 px-4 py-2 text-sm font-semibold text-white">
                      채팅
                    </Link>
                  </div>
                </div>

                <div className="mt-8 text-center">
                  <p className="text-sm font-semibold text-white/80">
                    {selectedSubject ? `현재 과목 ${selectedSubject.name}` : "과목을 선택해 주세요"}
                  </p>
                  <p className="mt-4 text-6xl font-bold tracking-[0.08em] text-white sm:text-7xl">
                    {formatSeconds(totalSeconds)}
                  </p>
                  <p className="mt-4 text-sm text-white/80">
                    남은 목표 시간 {formatSeconds(remainingSeconds)}
                  </p>
                </div>

                <div className="mt-8 h-2 w-full bg-white/20">
                  <div
                    className="h-full bg-white transition-all"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleStart}
                    disabled={isRunning}
                    className="bg-white px-6 py-3 font-semibold text-slate-900 disabled:cursor-not-allowed disabled:bg-white/60"
                  >
                    시작
                  </button>
                  <button
                    type="button"
                    onClick={handleStop}
                    disabled={!isRunning}
                    className="bg-white/10 px-6 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    정지
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFriendPanelOpen((prev) => !prev);
                      if (!friendPanelOpen) {
                        handleSearchFriends("");
                      }
                    }}
                    className="bg-white/10 px-6 py-3 font-semibold text-white"
                  >
                    친구 관리
                  </button>
                </div>
              </header>

              <div className="grid gap-5 bg-[#f6f4ef] px-4 py-5 xl:grid-cols-[1.35fr_0.85fr]">
                <section className="border border-[#efe7dc] bg-white px-5 py-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-slate-800">과목 관리</h2>
                    <span
                      className={`h-3.5 w-3.5 rounded-full ${
                        isRunning ? "bg-slate-700" : "bg-slate-300"
                      }`}
                    />
                  </div>
                  <p className="mt-2 text-sm text-slate-500">
                    과목을 추가한 뒤 하나를 선택하고 타이머를 시작해 주세요.
                  </p>

                  <form onSubmit={handleAddSubject} className="mt-5 flex gap-3">
                    <input
                      value={subjectName}
                      onChange={(event) => setSubjectName(event.target.value)}
                      placeholder="예: 수학, 영어, 운영체제"
                      className="flex-1 border border-[#ece5da] bg-[#fffdfb] px-4 py-3 text-slate-800 outline-none transition focus:border-[#ffb98c]"
                    />
                    <button
                      type="submit"
                      className="whitespace-nowrap bg-slate-900 px-5 py-3 text-sm font-medium text-white"
                    >
                      추가
                    </button>
                  </form>

                  <div className="mt-5 space-y-3">
                    {subjects.length === 0 ? (
                      <div className="border border-dashed border-[#efe7dc] px-4 py-6 text-sm text-slate-400">
                        아직 추가된 과목이 없습니다. 첫 과목을 등록해 보세요.
                      </div>
                    ) : (
                      subjects.map((subject) => (
                        <button
                          key={subject.id}
                          type="button"
                          onClick={() => selectSubject(subject.id)}
                          className={`flex w-full items-center justify-between border px-4 py-4 text-left transition ${
                            selectedSubjectId === subject.id
                              ? "border-slate-300 bg-slate-100"
                              : "border-[#efe7dc] bg-[#fffdfb] hover:bg-[#fffaf6]"
                          }`}
                        >
                          <div>
                            <p className="font-medium text-slate-800">{subject.name}</p>
                            <p className="mt-1 text-sm text-slate-500">누적 공부시간</p>
                          </div>
                          <span className="text-lg font-semibold text-slate-700">
                            {formatSeconds(subject.seconds)}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </section>
              </div>

              {actionMessage ? (
                <div className="mt-5 border border-slate-200 bg-slate-100 px-4 py-3 text-sm text-slate-700">
                  {actionMessage}
                </div>
              ) : null}

              {bootError ? (
                <div className="mt-4 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {bootError}
                </div>
              ) : null}
            </div>

            <aside className="w-full shrink-0 bg-[#f6f4ef] px-4 pb-5 lg:w-[360px] lg:px-0 lg:py-5 lg:pr-5">
              <section className="border border-[#efe7dc] bg-white px-5 py-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">오늘의 요약</p>
                    <h2 className="mt-2 text-xl font-semibold text-slate-800">몰입 현황</h2>
                  </div>
                  <span
                    className={`inline-flex h-3.5 w-3.5 rounded-full ${
                      isRunning ? "bg-slate-700" : "bg-slate-300"
                    }`}
                  />
                </div>

                <dl className="mt-6 space-y-4">
                  <div className="bg-[#fffdfb] p-4">
                    <dt className="text-sm text-slate-500">총 공부 시간</dt>
                    <dd className="mt-1 text-2xl font-semibold text-slate-800">
                      {formatSeconds(totalSeconds)}
                    </dd>
                  </div>
                  <div className="bg-[#fffdfb] p-4">
                    <dt className="text-sm text-slate-500">현재 상태</dt>
                    <dd className="mt-1 text-2xl font-semibold text-slate-800">
                      {isRunning ? "공부 중" : "대기 중"}
                    </dd>
                  </div>
                  <div className="bg-[#fffdfb] p-4">
                    <dt className="text-sm text-slate-500">선택된 과목</dt>
                    <dd className="mt-1 text-2xl font-semibold text-slate-800">
                      {selectedSubject?.name || "-"}
                    </dd>
                  </div>
                </dl>
              </section>

              {friendPanelOpen ? (
                <section className="mt-5 border border-[#efe7dc] bg-white px-5 py-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-slate-800">친구 관리</h2>
                    <button
                      type="button"
                      onClick={() => setFriendPanelOpen(false)}
                      className="text-sm text-slate-400 transition hover:text-slate-700"
                    >
                      닫기
                    </button>
                  </div>

                  <div className="mt-5">
                    <label className="text-sm text-slate-500">닉네임 검색</label>
                    <div className="mt-2 flex gap-2">
                      <input
                        value={friendSearchKeyword}
                        onChange={(event) => setFriendSearchKeyword(event.target.value)}
                        placeholder="친구 닉네임 입력"
                        className="flex-1 border border-[#ece5da] bg-[#fffdfb] px-4 py-3 text-slate-800 outline-none transition focus:border-[#ffb98c]"
                      />
                      <button
                        type="button"
                        onClick={() => handleSearchFriends()}
                        className="bg-slate-900 px-4 py-3 font-medium text-white"
                      >
                        검색
                      </button>
                    </div>
                  </div>

                  <div className="mt-6">
                    <p className="text-sm text-slate-500">팔로우 목록</p>
                    <div className="mt-3 space-y-3">
                      {friends.length === 0 ? (
                        <div className="border border-dashed border-[#efe7dc] px-4 py-5 text-sm text-slate-400">
                          아직 팔로우한 친구가 없습니다.
                        </div>
                      ) : (
                        friends.map((friend) => (
                          <div
                            key={friend.id}
                            className="flex items-center justify-between border border-[#efe7dc] bg-[#fffdfb] px-4 py-4"
                          >
                            <div>
                              <p className="font-medium text-slate-800">{friend.nickname}</p>
                              <p className="mt-1 text-sm text-slate-500">{friend.email}</p>
                            </div>
                            <span
                              className={`inline-flex h-3.5 w-3.5 rounded-full ${
                                friend.isStudying
                                  ? "bg-slate-700"
                                  : "bg-slate-300"
                              }`}
                            />
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="mt-6">
                    <p className="text-sm text-slate-500">검색 결과</p>
                    <div className="mt-3 space-y-3">
                      {loadingSearch ? (
                        <div className="border border-[#efe7dc] px-4 py-5 text-sm text-slate-400">
                          검색 중입니다...
                        </div>
                      ) : searchResults.length === 0 ? (
                        <div className="border border-dashed border-[#efe7dc] px-4 py-5 text-sm text-slate-400">
                          표시할 검색 결과가 없습니다.
                        </div>
                      ) : (
                        searchResults.map((user) => (
                          <div
                            key={user.id}
                            className="border border-[#efe7dc] bg-[#fffdfb] px-4 py-4"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="font-medium text-slate-800">{user.nickname}</p>
                                <p className="mt-1 text-sm text-slate-500">{user.email}</p>
                              </div>
                              <button
                                type="button"
                                disabled={Boolean(user.isFollowing)}
                                onClick={() => handleFollow(user.id)}
                                className="bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:bg-slate-300"
                              >
                                {user.isFollowing ? "팔로우 완료" : "팔로우"}
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </section>
              ) : null}
            </aside>
          </div>
        </section>

        {goalModalOpen ? (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/55 px-4 backdrop-blur-sm">
            <div className="w-full max-w-md border border-[#ffd4b5] bg-white p-6 shadow-2xl">
              <p className="text-sm uppercase tracking-[0.3em] text-slate-600">Today Goal</p>
              <h2 className="mt-3 text-2xl font-semibold text-slate-800">오늘 목표 시간을 설정하세요</h2>
              <p className="mt-3 text-sm text-slate-500">
                이 값은 메인 타이머의 목표 진행률과 남은 시간 계산에 즉시 반영됩니다.
              </p>

              <form onSubmit={handleGoalSubmit} className="mt-6 space-y-4">
                <input
                  inputMode="numeric"
                  value={goalHours}
                  onChange={(event) => setGoalHours(event.target.value)}
                  placeholder="예: 6"
                  className="w-full border border-[#ece5da] bg-[#fffdfb] px-4 py-3 text-slate-800 outline-none transition focus:border-[#ffb98c]"
                />
                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="flex-1 bg-slate-900 px-4 py-3 font-medium text-white"
                  >
                    저장
                  </button>
                  <button
                    type="button"
                    onClick={() => setGoalModalOpen(false)}
                    className="flex-1 border border-[#efe7dc] bg-[#fffdfb] px-4 py-3 font-medium text-slate-700"
                  >
                    나중에
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : null}

        {escapedWhileRunning ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4">
            <div className="w-full max-w-lg border border-red-200 bg-white p-8 text-center shadow-2xl">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-50 text-4xl">
                !
              </div>
              <h2 className="mt-6 text-3xl font-semibold text-slate-800">화면을 벗어났습니다.</h2>
              <p className="mt-4 text-slate-600">
                공부 중에는 브라우저 탭 이동 또는 창 최소화를 하지 않도록 유도하는 경고 모달입니다.
              </p>
              <button
                type="button"
                onClick={closeEscapeModal}
                className="mt-8 bg-slate-900 px-6 py-3 font-medium text-white"
              >
                다시 집중하기
              </button>
            </div>
          </div>
        ) : null}
      </main>
    </>
  );
}
