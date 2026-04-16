import { useMemo, useState } from "react";

import AppShell from "@/components/AppShell";

type GroupMember = {
  id: number;
  nickname: string;
  todaySeconds: number;
  isStudying: boolean;
};

type GroupCard = {
  id: number;
  name: string;
  memberCount: number;
  typeAuth: boolean;
  typeRanking: boolean;
  members: GroupMember[];
};

const followedFriends = [
  { id: 1, nickname: "미라클모닝" },
  { id: 2, nickname: "문제풀이러" },
  { id: 3, nickname: "행정법장인" },
  { id: 4, nickname: "영단어수집가" }
];

const initialGroups: GroupCard[] = [
  {
    id: 1,
    name: "새벽 집중반",
    memberCount: 4,
    typeAuth: true,
    typeRanking: true,
    members: [
      { id: 1, nickname: "열공러", todaySeconds: 12840, isStudying: true },
      { id: 2, nickname: "미라클모닝", todaySeconds: 14410, isStudying: true },
      { id: 3, nickname: "문제풀이러", todaySeconds: 8450, isStudying: false },
      { id: 4, nickname: "영단어수집가", todaySeconds: 6710, isStudying: false }
    ]
  },
  {
    id: 2,
    name: "주말 공시 스터디",
    memberCount: 3,
    typeAuth: false,
    typeRanking: false,
    members: [
      { id: 1, nickname: "열공러", todaySeconds: 12840, isStudying: true },
      { id: 3, nickname: "행정법장인", todaySeconds: 17120, isStudying: true },
      { id: 4, nickname: "문제풀이러", todaySeconds: 8450, isStudying: false }
    ]
  }
];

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

export default function GroupPage() {
  const [groups, setGroups] = useState(initialGroups);
  const [selectedGroupId, setSelectedGroupId] = useState(initialGroups[0].id);
  const [groupName, setGroupName] = useState("");
  const [selectedFriendIds, setSelectedFriendIds] = useState<number[]>([]);
  const [typeAuth, setTypeAuth] = useState(true);
  const [typeRanking, setTypeRanking] = useState(true);
  const [pokeMessage, setPokeMessage] = useState("너 왜 공부 안 해. 다시 들어와라...");
  const [alertMessage, setAlertMessage] = useState("");
  const [pokeModalOpen, setPokeModalOpen] = useState(false);

  const selectedGroup =
    groups.find((group) => group.id === selectedGroupId) || initialGroups[0];

  const rankingEligibleGroups = useMemo(
    () => groups.filter((group) => group.typeRanking).length,
    [groups]
  );

  function toggleFriend(friendId: number) {
    setSelectedFriendIds((prev) =>
      prev.includes(friendId) ? prev.filter((id) => id !== friendId) : [...prev, friendId]
    );
  }

  function handleCreateGroup() {
    if (!groupName.trim()) {
      setAlertMessage("그룹명을 입력해 주세요.");
      return;
    }

    if (selectedFriendIds.length < 1 || selectedFriendIds.length > 99) {
      setAlertMessage("팔로우한 친구를 1명 이상 99명 이하로 선택해 주세요.");
      return;
    }

    const newGroup: GroupCard = {
      id: Date.now(),
      name: groupName.trim(),
      memberCount: selectedFriendIds.length + 1,
      typeAuth,
      typeRanking,
      members: [
        { id: 0, nickname: "열공러", todaySeconds: 12840, isStudying: true },
        ...selectedFriendIds.map((friendId) => {
          const friend = followedFriends.find((item) => item.id === friendId);

          return {
            id: friendId,
            nickname: friend?.nickname || "새 친구",
            todaySeconds: Math.floor(Math.random() * 12000),
            isStudying: Math.random() > 0.5
          };
        })
      ]
    };

    setGroups((prev) => [newGroup, ...prev]);
    setSelectedGroupId(newGroup.id);
    setGroupName("");
    setSelectedFriendIds([]);
    setTypeAuth(true);
    setTypeRanking(true);
    setAlertMessage("새 그룹이 생성되었습니다.");
  }

  function handlePoke(memberNickname: string) {
    setPokeModalOpen(true);
    setAlertMessage(`${memberNickname}님에게 깨우기를 보냈습니다.`);
  }

  return (
    <AppShell
      title="그룹"
      description="팔로우한 친구로 스터디 그룹을 만들고, 실시간 공부 현황과 깨우기 흐름을 확인할 수 있습니다."
      eyebrow="Phase 2 Group"
    >
      <div className="grid gap-6 xl:grid-cols-[1.05fr_1.25fr]">
        <section className="space-y-6">
          <div className="border border-[#efe7dc] bg-white px-5 py-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">내 그룹 대시보드</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-800">참여 그룹 현황</h2>
              </div>
              <span className="bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700">
                랭킹 도전 그룹 {rankingEligibleGroups}개
              </span>
            </div>

            <div className="mt-5 space-y-3">
              {groups.map((group) => (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => setSelectedGroupId(group.id)}
                  className={`w-full border px-4 py-4 text-left transition ${
                    selectedGroupId === group.id
                      ? "border-slate-300 bg-slate-100"
                      : "border-[#efe7dc] bg-[#fffdfb] hover:bg-[#fffaf6]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-lg font-semibold text-slate-800">{group.name}</p>
                      <p className="mt-1 text-sm text-slate-500">인원 {group.memberCount}명</p>
                    </div>
                    <div className="flex gap-2 text-xs">
                      <span className="rounded-full bg-white/5 px-3 py-1 text-slate-200">
                        화면 인증 {group.typeAuth ? "O" : "X"}
                      </span>
                      <span className="rounded-full bg-white/5 px-3 py-1 text-slate-200">
                        랭킹 도전 {group.typeRanking ? "O" : "X"}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="border border-[#efe7dc] bg-white px-5 py-5">
            <p className="text-sm text-slate-500">그룹 생성</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-800">팔로우 친구로 새 그룹 만들기</h2>
            <p className="mt-2 text-sm text-slate-500">
              PRD 기준으로 2명 이상 100명 이하 구성을 가정하고, 현재 화면에서는 나를 포함한 총 인원을 계산합니다.
            </p>

            <div className="mt-5 space-y-4">
              <input
                value={groupName}
                onChange={(event) => setGroupName(event.target.value)}
                placeholder="예: 행정법 합격반"
                className="w-full rounded-2xl border border-[#ece5da] bg-[#fffdfb] px-4 py-3 text-slate-800 outline-none transition focus:border-[#cbd5e1]"
              />

              <div className="grid gap-3 sm:grid-cols-2">
                {followedFriends.map((friend) => {
                  const active = selectedFriendIds.includes(friend.id);

                  return (
                    <button
                      key={friend.id}
                      type="button"
                      onClick={() => toggleFriend(friend.id)}
                      className={`rounded-2xl border px-4 py-4 text-left transition ${
                        active
                          ? "border-slate-300 bg-slate-100"
                          : "border-[#efe7dc] bg-[#fffdfb] hover:bg-[#fffaf6]"
                      }`}
                    >
                      <p className="font-medium text-slate-800">{friend.nickname}</p>
                      <p className="mt-1 text-sm text-slate-500">
                        {active ? "선택됨" : "클릭하여 멤버 추가"}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setTypeAuth((prev) => !prev)}
                  className="rounded-2xl border border-[#ece5da] bg-[#fffdfb] px-4 py-4 text-left"
                >
                  <p className="font-medium text-slate-800">화면 인증</p>
                  <p className="mt-1 text-sm text-slate-500">{typeAuth ? "인증 O" : "인증 X"}</p>
                </button>
                <button
                  type="button"
                  onClick={() => setTypeRanking((prev) => !prev)}
                  className="rounded-2xl border border-[#ece5da] bg-[#fffdfb] px-4 py-4 text-left"
                >
                  <p className="font-medium text-slate-800">랭킹 도전</p>
                  <p className="mt-1 text-sm text-slate-500">
                    {typeRanking ? "랭킹 도전 O" : "랭킹 도전 X"}
                  </p>
                </button>
              </div>

              <button
                type="button"
                onClick={handleCreateGroup}
                className="w-full rounded-2xl bg-orange-500 px-5 py-3 font-semibold text-slate-800 transition hover:bg-orange-400"
              >
                그룹 생성하기
              </button>
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <div className="border border-[#efe7dc] bg-white px-5 py-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">실시간 현황</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-800">{selectedGroup.name}</h2>
              </div>
              <span className="rounded-full bg-white/5 px-4 py-2 text-sm text-slate-200">
                팀원 {selectedGroup.memberCount}명
              </span>
            </div>

            <div className="mt-5 space-y-3">
              {selectedGroup.members.map((member) => (
                <div
                  key={`${selectedGroup.id}-${member.id}`}
                  className="rounded-[1.5rem] border border-[#ece5da] bg-[#fffdfb] p-4"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span
                        className={`inline-flex h-3.5 w-3.5 rounded-full ${
                          member.isStudying
                            ? "bg-orange-400 shadow-lg shadow-orange-400/50"
                            : "bg-black"
                        }`}
                      />
                      <div>
                        <p className="font-medium text-slate-800">{member.nickname}</p>
                        <p className="mt-1 text-sm text-slate-500">
                          오늘 공부시간 {formatSeconds(member.todaySeconds)}
                        </p>
                      </div>
                    </div>

                    {!member.isStudying ? (
                      <button
                        type="button"
                        onClick={() => handlePoke(member.nickname)}
                        className="rounded-full bg-red-500 px-4 py-2 text-sm font-medium text-slate-800 transition hover:bg-red-400"
                      >
                        깨우기
                      </button>
                    ) : (
                      <span className="bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700">
                        공부 중
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border border-[#efe7dc] bg-white px-5 py-5">
            <p className="text-sm text-slate-500">깨우기 문구</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-800">보낼 메시지 미리보기</h2>
            <textarea
              value={pokeMessage}
              onChange={(event) => setPokeMessage(event.target.value)}
              rows={4}
              className="mt-5 w-full rounded-2xl border border-[#ece5da] bg-[#fffdfb] px-4 py-3 text-slate-800 outline-none transition focus:border-[#cbd5e1]"
            />
          </div>

          {alertMessage ? (
            <div className="rounded-2xl border border-orange-400/20 bg-orange-500/10 px-4 py-3 text-sm text-orange-100">
              {alertMessage}
            </div>
          ) : null}
        </section>
      </div>

      {pokeModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-xl rounded-[2rem] border border border-[#efe7dc] bg-white p-8 text-center shadow-2xl">
            <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-slate-100 text-6xl">
              FIRE
            </div>
            <h2 className="mt-6 text-3xl font-semibold text-slate-800">발등에 불이 떨어졌습니다</h2>
            <p className="mt-4 text-lg text-slate-700">{pokeMessage}</p>
            <p className="mt-3 text-sm text-slate-500">
              이 모달은 PRD의 깨우기 수신 경험을 강하게 보여주기 위한 화면 예시입니다.
            </p>
            <button
              type="button"
              onClick={() => setPokeModalOpen(false)}
              className="mt-8 rounded-full bg-orange-500 px-6 py-3 font-medium text-slate-800"
            >
              다시 공부하러 가기
            </button>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}
