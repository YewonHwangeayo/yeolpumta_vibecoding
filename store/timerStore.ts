import { create } from "zustand";

type SubjectRecord = {
  id: string;
  name: string;
  seconds: number;
};

type TimerState = {
  dailyGoalSeconds: number;
  selectedSubjectId: string | null;
  isRunning: boolean;
  startedAt: string | null;
  totalSeconds: number;
  subjects: SubjectRecord[];
  escapedWhileRunning: boolean;
  setGoal: (seconds: number) => void;
  addSubject: (name: string) => void;
  selectSubject: (subjectId: string) => void;
  startTimer: (startedAt: string) => void;
  stopTimer: () => void;
  tick: () => void;
  markEscaped: () => void;
  closeEscapeModal: () => void;
  syncFromServer: (payload: {
    dailyGoalSeconds: number;
    totalSeconds: number;
    subjects: SubjectRecord[];
  }) => void;
};

export const useTimerStore = create<TimerState>((set) => ({
  dailyGoalSeconds: 4 * 60 * 60,
  selectedSubjectId: null,
  isRunning: false,
  startedAt: null,
  totalSeconds: 0,
  subjects: [],
  escapedWhileRunning: false,
  setGoal: (seconds) => set({ dailyGoalSeconds: seconds }),
  addSubject: (name) =>
    set((state) => {
      const subject = {
        id: crypto.randomUUID(),
        name,
        seconds: 0
      };

      return {
        subjects: [...state.subjects, subject],
        selectedSubjectId: state.selectedSubjectId || subject.id
      };
    }),
  selectSubject: (subjectId) => set({ selectedSubjectId: subjectId }),
  startTimer: (startedAt) =>
    set({
      isRunning: true,
      startedAt,
      escapedWhileRunning: false
    }),
  stopTimer: () =>
    set({
      isRunning: false,
      startedAt: null
    }),
  tick: () =>
    set((state) => {
      if (!state.isRunning || !state.selectedSubjectId) {
        return state;
      }

      return {
        totalSeconds: state.totalSeconds + 1,
        subjects: state.subjects.map((subject) =>
          subject.id === state.selectedSubjectId
            ? { ...subject, seconds: subject.seconds + 1 }
            : subject
        )
      };
    }),
  markEscaped: () => set({ escapedWhileRunning: true }),
  closeEscapeModal: () => set({ escapedWhileRunning: false }),
  syncFromServer: ({ dailyGoalSeconds, totalSeconds, subjects }) =>
    set((state) => ({
      dailyGoalSeconds,
      totalSeconds,
      subjects,
      selectedSubjectId:
        state.selectedSubjectId && subjects.some((item) => item.id === state.selectedSubjectId)
          ? state.selectedSubjectId
          : subjects[0]?.id || null
    }))
}));
