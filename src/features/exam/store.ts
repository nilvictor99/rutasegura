import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Attempt, Question } from '@/data/schema';
import { shuffleSeed } from '@/lib/shuffle';
import {
  db,
  saveAttempt,
  saveAnswer,
  getAttempts,
  getAttempt,
  getAnswersByAttempt,
  saveQuestionStats,
  getQuestionStats,
  setSetting,
  getSettings,
} from '@/lib/db';

export interface ExamState {
  attempt: Attempt | null;
  currentQuestionIndex: number;
  answers: Map<number, 'a' | 'b' | 'c' | 'd' | null>;
  markedForReview: Set<number>;
  changedAnswers: Map<number, number>;
  startTime: number | null;
  lastActivityTime: number | null;
  isCompleted: boolean;
  bank: Question[];
  examQuestions: Question[];
  seed: string;
  timeLimitMinutes: number;
  setTimeLimitMinutes: (minutes: number) => void;

  startExam: (params: {
    mode: string;
    totalQuestions?: number;
    topic?: string;
    seed?: string;
    bank: Question[];
    timeLimitMinutes?: number;
  }) => void;
  answerQuestion: (questionId: number, option: 'a' | 'b' | 'c' | 'd' | null) => void;
  markForReview: (questionId: number) => void;
  nextQuestion: () => void;
  prevQuestion: () => void;
  goToQuestion: (index: number) => void;
  finishExam: () => Promise<void>;
  resumeExam: (attempt: Attempt, answers: Record<number, string>) => void;
  reset: () => void;
  currentQuestion: () => Question | null;
  progress: () => { current: number; total: number; answered: number };
  timeRemaining: () => number | null;
  isLastQuestion: () => boolean;

  // Persistencia
  loadAttempts: () => Promise<Attempt[]>;
  loadAttempt: (id: string) => Promise<Attempt | undefined>;
  loadAnswers: (attemptId: string) => Promise<AnswerLog[]>;
  updateQuestionStats: (questionId: number, correct: boolean, timeMs: number) => Promise<void>;
  loadQuestionStats: () => Promise<QuestionStats[]>;
  loadSettings: () => Promise<Record<string, unknown>>;
  saveSetting: (key: string, value: unknown) => Promise<void>;
}

export interface AnswerLog {
  id?: number;
  attemptId: string;
  questionId: number;
  isTrap: boolean;
  selected: 'a' | 'b' | 'c' | 'd' | null;
  correct: boolean;
  timeMs: number;
  markedForReview: boolean;
  changedAnswer: number;
  topic: string;
  at: number;
}

export interface QuestionStats {
  questionId: number;
  topic: string;
  seen: number;
  wrong: number;
  avgTimeMs: number;
  lastSeenAt: number;
  streakCorrect: number;
  box: number;
}

/**
 * Tipo de vista del store para componentes.
 * Permite evitar problemas de inferencia de tipos con Zustand + persist.
 */
export interface ExamViewState {
  currentQuestion: () => Question | null;
  examQuestions: Question[];
  answers: Map<number, 'a' | 'b' | 'c' | 'd' | null>;
  markedForReview: Set<number>;
  progress: () => { current: number; total: number; answered: number };
  timeRemaining: () => number | null;
  timeLimitMinutes: number;
  answerQuestion: (questionId: number, option: 'a' | 'b' | 'c' | 'd' | null) => void;
  markForReview: (questionId: number) => void;
  nextQuestion: () => void;
  prevQuestion: () => void;
  goToQuestion: (index: number) => void;
  finishExam: () => Promise<void>;
  isLastQuestion: () => boolean;
  isCompleted: boolean;
}

export const useExamStore = create<ExamState>()(
  persist(
    (set, get) => ({
      attempt: null,
      currentQuestionIndex: 0,
      answers: new Map(),
      markedForReview: new Set(),
      changedAnswers: new Map(),
      startTime: null,
      lastActivityTime: null,
      isCompleted: false,
      bank: [],
      examQuestions: [],
      seed: '',
      timeLimitMinutes: 40,
      setTimeLimitMinutes: (minutes) => set({ timeLimitMinutes: minutes }),

      startExam: ({
        mode,
        totalQuestions,
        topic,
        seed: providedSeed,
        bank,
        timeLimitMinutes = 40,
      }) => {
        const s = providedSeed ?? `exam-${Date.now()}`;
        let selected: Question[] = [];

        if (mode === 'oficial') {
          const byTopic = new Map<string, Question[]>();
          for (const q of bank) {
            const arr = byTopic.get(q.topic) ?? [];
            arr.push(q);
            byTopic.set(q.topic, arr);
          }
          const topics = Array.from(byTopic.keys());
          const target = totalQuestions ?? 40;
          const perTopic = Math.max(1, Math.floor(target / topics.length));
          for (const [topic, questions] of byTopic) {
            const take = Math.min(perTopic, questions.length);
            selected.push(...shuffleSeed(questions, `${s}-${topic}`).slice(0, take));
          }
          if (selected.length < target) {
            const remaining = bank.filter((q) => !selected.some((sq) => sq.id === q.id));
            selected.push(
              ...shuffleSeed(remaining, `${s}-fill`).slice(0, target - selected.length)
            );
          }
          selected = shuffleSeed(selected, s).slice(0, target);
        } else if (mode === 'trampa') {
          const win = window as unknown as { TRAP_BANK?: Question[] };
          const traps = win.TRAP_BANK ?? [];
          const target = totalQuestions ?? 15;
          selected = shuffleSeed(traps, s).slice(0, target);
        } else {
          const target = totalQuestions ?? 20;
          selected = shuffleSeed(
            bank.filter((q) => q.source !== 'trampa-original'),
            s
          ).slice(0, target);
        }

        const now = Date.now();
        const attempt: Attempt = {
          id: `attempt-${now}`,
          mode: mode as Attempt['mode'],
          startedAt: now,
          durationSec: 0,
          total: selected.length,
          correct: 0,
          incorrect: 0,
          blank: 0,
          scorePct: 0,
          passed: null,
          questionIds: selected.map((q) => q.id),
          configSnapshot: { mode, totalQuestions, topic, timeLimitMinutes },
          seed: s,
          trapCorrect: 0,
          trapIncorrect: 0,
          trapBlank: 0,
          trapFallRate: 0,
          timeLimitMinutes,
        };

        set({
          attempt,
          currentQuestionIndex: 0,
          answers: new Map(),
          markedForReview: new Set(),
          changedAnswers: new Map(),
          startTime: now,
          lastActivityTime: now,
          isCompleted: false,
          bank,
          examQuestions: selected,
          seed: s,
          timeLimitMinutes,
        });
      },

      answerQuestion: (questionId, option) => {
        const { answers, changedAnswers } = get();
        const prev = answers.get(questionId);
        const next = new Map(answers);
        next.set(questionId, option);

        if (prev !== null && prev !== option) {
          const changes = new Map(changedAnswers);
          changes.set(questionId, (changes.get(questionId) ?? 0) + 1);
          set({ changedAnswers: changes });
        }

        set({ answers: next, lastActivityTime: Date.now() });
      },

      markForReview: (questionId) => {
        const { markedForReview } = get();
        const next = new Set(markedForReview);
        if (next.has(questionId)) next.delete(questionId);
        else next.add(questionId);
        set({ markedForReview: next, lastActivityTime: Date.now() });
      },

      nextQuestion: () => {
        const { currentQuestionIndex, examQuestions, isCompleted } = get();
        if (isCompleted) return;
        if (currentQuestionIndex < examQuestions.length - 1) {
          set({ currentQuestionIndex: currentQuestionIndex + 1, lastActivityTime: Date.now() });
        }
      },

      prevQuestion: () => {
        const { currentQuestionIndex, isCompleted } = get();
        if (isCompleted) return;
        if (currentQuestionIndex > 0) {
          set({ currentQuestionIndex: currentQuestionIndex - 1, lastActivityTime: Date.now() });
        }
      },

      goToQuestion: (index) => {
        const { examQuestions, isCompleted } = get();
        if (isCompleted) return;
        if (index >= 0 && index < examQuestions.length) {
          set({ currentQuestionIndex: index, lastActivityTime: Date.now() });
        }
      },

      finishExam: async () => {
        const { attempt, answers, examQuestions, startTime } = get();
        if (!attempt || !startTime) return;

        const now = Date.now();
        let correct = 0;
        let incorrect = 0;
        let blank = 0;

        let trapCorrect = 0;
        let trapIncorrect = 0;
        let trapBlank = 0;

        for (const q of examQuestions) {
          const ans = answers.get(q.id);
          if (ans === null) blank++;
          else if (ans === q.correct) correct++;
          else incorrect++;

          if (q.source === 'trampa-original') {
            if (ans === null) trapBlank++;
            else if (ans === q.correct) trapCorrect++;
            else trapIncorrect++;
          }
        }

        const scorePct = Math.round((correct / examQuestions.length) * 100);
        const passed = correct >= 35;
        const trapFallRate =
          trapCorrect + trapIncorrect + trapBlank > 0
            ? Math.round((trapIncorrect / (trapCorrect + trapIncorrect + trapBlank)) * 100)
            : 0;

        const updatedAttempt: Attempt = {
          ...attempt,
          finishedAt: now,
          durationSec: Math.floor((now - startTime) / 1000),
          correct,
          incorrect,
          blank,
          scorePct,
          passed,
          trapCorrect,
          trapIncorrect,
          trapBlank,
          trapFallRate,
        };

        // Guardar intento en IndexedDB
        await saveAttempt(updatedAttempt);

        // Guardar cada respuesta
        for (const q of examQuestions) {
          const ans = answers.get(q.id);
          await saveAnswer({
            attemptId: attempt.id,
            questionId: q.id,
            isTrap: q.source === 'trampa-original',
            selected: ans ?? null,
            correct: ans === q.correct,
            timeMs: 0,
            markedForReview: false,
            changedAnswer: 0,
            topic: q.topic,
            at: now,
          });
        }

        set({
          attempt: updatedAttempt,
          isCompleted: true,
          lastActivityTime: now,
        });
      },

      resumeExam: (attempt, answersRecord) => {
        const answers = new Map(
          Object.entries(answersRecord).map(([id, opt]) => [
            parseInt(id, 10),
            opt as 'a' | 'b' | 'c' | 'd' | null,
          ])
        );
        set({
          attempt,
          answers,
          currentQuestionIndex: 0,
          startTime: attempt.startedAt,
          lastActivityTime: Date.now(),
          isCompleted: !!attempt.finishedAt,
        });
      },

      reset: () => {
        set({
          attempt: null,
          currentQuestionIndex: 0,
          answers: new Map(),
          markedForReview: new Set(),
          changedAnswers: new Map(),
          startTime: null,
          lastActivityTime: null,
          isCompleted: false,
          examQuestions: [],
          seed: '',
        });
      },

      currentQuestion: () => {
        const { examQuestions, currentQuestionIndex } = get();
        return examQuestions[currentQuestionIndex] ?? null;
      },

      progress: () => {
        const { answers, examQuestions } = get();
        const answered = Array.from(answers.values()).filter((a) => a !== null).length;
        return {
          current: get().currentQuestionIndex + 1,
          total: examQuestions.length,
          answered,
        };
      },

      timeRemaining: () => {
        const { attempt, startTime, timeLimitMinutes } = get();
        if (!attempt || !startTime) return null;
        const limitMinutes =
          attempt.mode === 'oficial' || attempt.mode === 'trampa'
            ? timeLimitMinutes > 0
              ? timeLimitMinutes
              : attempt.mode === 'oficial'
                ? 40
                : 20
            : 0;
        if (limitMinutes === 0) return null;
        const elapsed = Date.now() - startTime;
        return Math.max(0, limitMinutes * 60 * 1000 - elapsed);
      },

      isLastQuestion: () => {
        const { currentQuestionIndex, examQuestions } = get();
        return currentQuestionIndex >= examQuestions.length - 1;
      },

      // Persistencia
      loadAttempts: async () => getAttempts(),
      loadAttempt: async (id) => getAttempt(id),
      loadAnswers: async (attemptId) => getAnswersByAttempt(attemptId),
      updateQuestionStats: async (questionId, correct, timeMs) => {
        const { bank } = get();
        const stats = await db.questionStats.get(questionId);
        const now = Date.now();
        const q = bank.find((q) => q.id === questionId);
        const topic = q?.topic ?? 'general';
        if (stats) {
          const newSeen = stats.seen + 1;
          const newWrong = stats.wrong + (correct ? 0 : 1);
          const newAvg = (stats.avgTimeMs * stats.seen + timeMs) / newSeen;
          const newStreak = correct ? stats.streakCorrect + 1 : 0;
          let newBox = stats.box;
          if (correct && newBox < 5) newBox += 1;
          else if (!correct) newBox = 1;

          await saveQuestionStats({
            ...stats,
            seen: newSeen,
            wrong: newWrong,
            avgTimeMs: newAvg,
            lastSeenAt: now,
            streakCorrect: newStreak,
            box: newBox,
          });
        } else {
          const newBox = correct ? 2 : 1;
          await saveQuestionStats({
            questionId,
            topic,
            seen: 1,
            wrong: correct ? 0 : 1,
            avgTimeMs: timeMs,
            lastSeenAt: now,
            streakCorrect: correct ? 1 : 0,
            box: newBox,
          });
        }
      },
      loadQuestionStats: async () => getQuestionStats(),
      loadSettings: async () => getSettings(),
      saveSetting: async (key, value) => setSetting(key, value),
    }),
    {
      name: 'exam-storage',
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        attempt: state.attempt,
        answers: Array.from(state.answers.entries()),
        markedForReview: Array.from(state.markedForReview),
        changedAnswers: Array.from(state.changedAnswers.entries()),
        startTime: state.startTime,
        lastActivityTime: state.lastActivityTime,
        isCompleted: state.isCompleted,
        examQuestions: state.examQuestions,
        seed: state.seed,
      }),
    }
  )
);
