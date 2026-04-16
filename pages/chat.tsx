import { useMemo, useState } from "react";

import AppShell from "@/components/AppShell";

const followList = [
  { id: 1, nickname: "미라클모닝", unread: 0 },
  { id: 2, nickname: "문제풀이러", unread: 2 },
  { id: 3, nickname: "행정법장인", unread: 1 }
];

const initialRooms = [
  {
    id: 1,
    participant: "미라클모닝",
    messages: [
      { id: 1, sender: "미라클모닝", content: "오늘도 새벽반 달릴까요?", isRead: true },
      { id: 2, sender: "열공러", content: "좋아요. 6시에 시작할게요.", isRead: true }
    ]
  },
  {
    id: 2,
    participant: "문제풀이러",
    messages: [
      { id: 1, sender: "문제풀이러", content: "모의고사 풀었어요?", isRead: false },
      { id: 2, sender: "문제풀이러", content: "끝나면 같이 오답 정리해요.", isRead: false }
    ]
  }
];

export default function ChatPage() {
  const [rooms, setRooms] = useState(initialRooms);
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const [followPickerOpen, setFollowPickerOpen] = useState(false);

  const selectedRoom =
    rooms.find((room) => room.id === selectedRoomId) || null;

  const notificationSummary = useMemo(
    () => ({
      likes: 12,
      newFollowers: ["집중러버", "야간형공부러"],
      pokes: 3
    }),
    []
  );

  function handleCreateRoom(nickname: string) {
    const exists = rooms.find((room) => room.participant === nickname);

    if (exists) {
      setSelectedRoomId(exists.id);
      setFollowPickerOpen(false);
      return;
    }

    const nextRoomId = rooms.reduce((maxId, room) => Math.max(maxId, room.id), 0) + 1;

    const newRoom = {
      id: nextRoomId,
      participant: nickname,
      messages: [
        {
          id: 1,
          sender: nickname,
          content: "새 채팅방이 생성되었습니다.",
          isRead: false
        }
      ]
    };

    setRooms((prev) => [newRoom, ...prev]);
    setSelectedRoomId(newRoom.id);
    setFollowPickerOpen(false);
  }

  function handleSendMessage() {
    if (!newMessage.trim()) {
      return;
    }

    setRooms((prev) =>
      prev.map((room) =>
        room.id === selectedRoomId
          ? {
              ...room,
              messages: [
                ...room.messages,
                {
                  id: room.messages.length + 1,
                  sender: "열공러",
                  content: newMessage.trim(),
                  isRead: true
                }
              ]
            }
          : room
      )
    );
    setNewMessage("");
  }

  return (
    <AppShell
      title="채팅 및 알림"
      description="팔로우 목록에서 1:1 채팅방을 만들고, 읽음 표시와 알림 요약 UI를 함께 확인할 수 있습니다."
      eyebrow="Phase 4 Chat"
    >
      {selectedRoom ? (
        <section className="border border-[#efe7dc] bg-white px-5 py-5">
          <div className="flex items-center gap-3 border-b border-[#efe7dc] pb-4">
            <button
              type="button"
              onClick={() => setSelectedRoomId(null)}
              className="bg-slate-900 px-4 py-2 text-sm font-medium text-white"
            >
              목록
            </button>
            <div>
              <p className="text-sm text-slate-500">대화창</p>
              <h2 className="mt-1 text-2xl font-semibold text-slate-800">
                {selectedRoom.participant}
              </h2>
            </div>
          </div>

          <div className="mt-6 h-[520px] space-y-3 overflow-y-auto border border-[#efe7dc] bg-[#fffdfb] p-4">
            {selectedRoom.messages.map((message) => {
              const mine = message.sender === "열공러";

              return (
                <div
                  key={`${selectedRoom.id}-${message.id}`}
                  className={`flex ${mine ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[75%] px-4 py-3 ${
                      mine ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-800"
                    }`}
                  >
                    <p className="text-sm">{message.content}</p>
                    <p className="mt-2 text-right text-xs opacity-80">
                      {message.isRead ? "읽음" : "안 읽음"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 flex gap-3">
            <input
              value={newMessage}
              onChange={(event) => setNewMessage(event.target.value)}
              placeholder="메시지를 입력하세요."
              className="flex-1 border border-[#ece5da] bg-[#fffdfb] px-4 py-3 text-slate-800 outline-none transition focus:border-[#cbd5e1]"
            />
            <button
              type="button"
              onClick={handleSendMessage}
              className="bg-slate-900 px-5 py-3 font-medium text-white"
            >
              전송
            </button>
          </div>
        </section>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
          <section className="space-y-6">
            <div className="border border-[#efe7dc] bg-white px-5 py-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">채팅방</p>
                  <h2 className="mt-2 text-2xl font-semibold text-slate-800">1:1 대화 목록</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setFollowPickerOpen((prev) => !prev)}
                  className="flex h-11 w-11 items-center justify-center bg-slate-900 text-xl font-semibold text-white"
                >
                  +
                </button>
              </div>

              {followPickerOpen ? (
                <div className="mt-5 border border-[#efe7dc] bg-[#fffdfb] p-4">
                  <p className="text-sm text-slate-500">팔로우 목록에서 채팅 상대를 선택하세요.</p>
                  <div className="mt-3 space-y-2">
                    {followList.map((user) => (
                      <button
                        key={user.id}
                        type="button"
                        onClick={() => handleCreateRoom(user.nickname)}
                        className="w-full border border-[#efe7dc] bg-white px-4 py-3 text-left text-slate-800"
                      >
                        {user.nickname}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="mt-5 space-y-3">
                {rooms.map((room) => {
                  const unreadCount = room.messages.filter((message) => !message.isRead).length;

                  return (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => setSelectedRoomId(room.id)}
                      className="w-full border border-[#efe7dc] bg-[#fffdfb] px-4 py-4 text-left transition hover:bg-[#fffaf6]"
                    >
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-slate-800">{room.participant}</p>
                        {unreadCount > 0 ? (
                          <span className="bg-slate-900 px-3 py-1 text-xs text-white">
                            안 읽음 {unreadCount}
                          </span>
                        ) : (
                          <span className="border border-[#efe7dc] bg-[#fffdfb] px-3 py-1 text-xs text-slate-500">
                            모두 읽음
                          </span>
                        )}
                      </div>
                      <p className="mt-2 truncate text-sm text-slate-500">
                        {room.messages[room.messages.length - 1]?.content}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border border-[#efe7dc] bg-white px-5 py-5">
              <div className="flex items-center gap-2">
                <span className="text-lg">🔔</span>
                <div>
                  <p className="text-sm text-slate-500">알림</p>
                  <h2 className="mt-1 text-2xl font-semibold text-slate-800">받은 알림 요약</h2>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                <div className="border border-[#efe7dc] bg-[#fffdfb] p-4">
                  <p className="text-sm text-slate-500">좋아요</p>
                  <p className="mt-1 text-lg font-semibold text-slate-800">
                    새 좋아요 {notificationSummary.likes}개
                  </p>
                </div>
                <div className="border border-[#efe7dc] bg-[#fffdfb] p-4">
                  <p className="text-sm text-slate-500">새 팔로워</p>
                  <p className="mt-1 text-lg font-semibold text-slate-800">
                    {notificationSummary.newFollowers.join(", ")}
                  </p>
                </div>
                <div className="border border-[#efe7dc] bg-[#fffdfb] p-4">
                  <p className="text-sm text-slate-500">깨우기 수신</p>
                  <p className="mt-1 text-lg font-semibold text-slate-800">
                    오늘 {notificationSummary.pokes}회 수신
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="border border-[#efe7dc] bg-white px-5 py-5">
            <p className="text-sm text-slate-500">안내</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-800">채팅방을 선택해 주세요</h2>
            <p className="mt-4 text-slate-600">
              왼쪽 목록에서 채팅방을 누르면 이 페이지가 대화 화면으로 전환됩니다.
            </p>
          </section>
        </div>
      )}
    </AppShell>
  );
}
