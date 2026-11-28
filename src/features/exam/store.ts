import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { AnswerLog, Attempt, Question, QuestionStats } from '@/data/schema';
import { EXAM_CONFIG, passingScoreFor, type ExamMode } from '@/config/exam.config';
import { DEFAULT_SCORE_CONFIG, scoreExam } from '@/features/exam/scoring';
import { rehydrateExamState, type AnswerOption } from '@/features/exam/persistence';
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

interface StartExamParams {
  mode: string;
  totalQuestions?: number;
  topic?: string;
  seed?: string;
  bank: Question[];
  trapBank?: Question[];
  failedIds?: number[];
  timeLimitMinutes?: number;
}

export interface ExamState {
  attempt: Attempt | null;
  currentQuestionIndex: number;
  answers: Map<number, AnswerOption>;
  markedForReview: Set<number>;
  changedAnswers: Map<number, number>;
  questionTimes: Map<number, number>;
  startTime: number | null;
  lastActivityTime: number | null;
  isCompleted: boolean;
  bank: Question[];
  examQuestions: Question[];
  seed: string;
  timeLimitMinutes: number;
  setTimeLimitMinutes: (minutes: number) => void;

  startExam: (params: StartExamParams) => void;
  answerQuestion: (questionId: number, option: AnswerOption) => void;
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
  passingScore: () => number;

  loadAttempts: () => Promise<Attempt[]>;
  loadAttempt: (id: string) => Promise<Attempt | undefined>;
  loadAnswers: (attemptId: string) => Promise<AnswerLog[]>;
  updateQuestionStats: (
    questionId: number,
    correct: boolean,
    timeMs: number,
    topic?: string
  ) => Promise<void>;
  loadQuestionStats: () => Promise<QuestionStats[]>;
  loadSettings: () => Promise<Record<string, unknown>>;
  saveSetting: (key: string, value: unknown) => Promise<void>;
}

type TimedState = Pick<ExamState, 'questionTimes' | 'lastActivityTime'>;

/** Acumula el tiempo invertido en la pregunta activa antes de cambiar de estado. */
function withElapsedTime(state: TimedState, questionId: number | undefined, now: number) {
  const times = new Map(state.questionTimes);
  if (questionId === undefined || state.lastActivityTime === null) return times;
  const elapsed = Math.max(0, now - state.lastActivityTime);
  times.set(questionId, (times.get(questionId) ?? 0) + elapsed);
  return times;
}

function isExamMode(mode: string): mode is ExamMode {
  return mode in EXAM_CONFIG;
}

export const useExamStore = create<ExamState>()(
  persist(
    (set, get) => ({
      attempt: null,
      currentQuestionIndex: 0,
      answers: new Map(),
      markedForReview: new Set(),
      changedAnswers: new Map(),
      questionTimes: new Map(),
      startTime: null,
      lastActivityTime: null,
      isCompleted: false,
      bank: [],
      examQuestions: [],
      seed: '',
      timeLimitMinutes: EXAM_CONFIG.oficial.timeLimitMinutes,
      setTimeLimitMinutes: (minutes) => set({ timeLimitMinutes: minutes }),

      startExam: ({
        mode,
        totalQuestions,
        topic,
        seed: providedSeed,
        bank,
        trapBank = [],
        failedIds = [],
        timeLimitMinutes = EXAM_CONFIG.oficial.timeLimitMinutes,
      }) => {
        const s = providedSeed ?? `exam-${Date.now()}`;
        const examMode: ExamMode = isExamMode(mode) ? mode : 'practica';
        const config = EXAM_CONFIG[examMode];
        const target = totalQuestions ?? config.totalQuestions;
        let selected: Question[] = [];

        if (examMode === 'oficial') {
          const byTopic = new Map<string, Question[]>();
          for (const q of bank) {
            const arr = byTopic.get(q.topic) ?? [];
            arr.push(q);
            byTopic.set(q.topic, arr);
          }
          const topics = Array.from(byTopic.keys());
          const perTopic = Math.max(1, Math.floor(target / topics.length));
          for (const [questionTopic, questions] of byTopic) {
            const take = Math.min(perTopic, questions.length);
            selected.push(...shuffleSeed(questions, `${s}-${questionTopic}`).slice(0, take));
          }
          if (selected.length < target) {
            const remaining = bank.filter((q) => !selected.some((sq) => sq.id === q.id));
            selected.push(
              ...shuffleSeed(remaining, `${s}-fill`).slice(0, target - selected.length)
            );
          }
          selected = shuffleSeed(selected, s).slice(0, target);
        } else if (examMode === 'trampa') {
          selected = shuffleSeed(trapBank, s).slice(0, target);
        } else if (examMode === 'repaso' && failedIds.length > 0) {
          const failed = new Set(failedIds);
          selected = shuffleSeed(
            bank.filter((q) => failed.has(q.id)),
            s
          ).slice(0, target);
        } else {
          const pool = topic ? bank.filter((q) => q.topic === topic) : bank;
          selected = shuffleSeed(pool, s).slice(0, target);
        }

        const now = Date.now();
        const effectiveTimeLimit =
          examMode === 'oficial' ? timeLimitMinutes : examMode === 'trampa' ? 20 : 0;
        const attempt: Attempt = {
          id: `attempt-${now}`,
          mode: examMode,
          startedAt: now,
          durationSec: 0,
          total: selected.length,
          correct: 0,
          incorrect: 0,
          blank: 0,
          scorePct: 0,
          passed: null,
          questionIds: selected.map((q) => q.id),
          configSnapshot: { mode, totalQuestions, topic, timeLimitMinutes: effectiveTimeLimit },
          seed: s,
          trapCorrect: 0,
          trapIncorrect: 0,
          trapBlank: 0,
          trapFallRate: 0,
          timeLimitMinutes: effectiveTimeLimit,
        };

        set({
          attempt,
          currentQuestionIndex: 0,
          answers: new Map(),
          markedForReview: new Set(),
          changedAnswers: new Map(),
          questionTimes: new Map(),
          startTime: now,
          lastActivityTime: now,
          isCompleted: false,
          bank,
          examQuestions: selected,
          seed: s,
          timeLimitMinutes: effectiveTimeLimit,
        });
      },

      answerQuestion: (questionId, option) => {
        const state = get();
        const { answers, changedAnswers } = state;
        const prev = answers.get(questionId);
        const next = new Map(answers);
        next.set(questionId, option);
        const now = Date.now();

        let changes = changedAnswers;
        if (prev !== null && prev !== undefined && prev !== option) {
          changes = new Map(changedAnswers);
          changes.set(questionId, (changes.get(questionId) ?? 0) + 1);
        }

        set({
          answers: next,
          changedAnswers: changes,
          questionTimes: withElapsedTime(state, state.currentQuestion()?.id, now),
          lastActivityTime: now,
        });
      },

      markForReview: (questionId) => {
        const state = get();
        const next = new Set(state.markedForReview);
        if (next.has(questionId)) next.delete(questionId);
        else next.add(questionId);
        const now = Date.now();
        set({
          markedForReview: next,
          questionTimes: withElapsedTime(state, state.currentQuestion()?.id, now),
          lastActivityTime: now,
        });
      },

      nextQuestion: () => {
        const state = get();
        if (state.isCompleted || state.currentQuestionIndex >= state.examQuestions.length - 1)
          return;
        const now = Date.now();
        set({
          currentQuestionIndex: state.currentQuestionIndex + 1,
          questionTimes: withElapsedTime(state, state.currentQuestion()?.id, now),
          lastActivityTime: now,
        });
      },

      prevQuestion: () => {
        const state = get();
        if (state.isCompleted || state.currentQuestionIndex <= 0) return;
        const now = Date.now();
        set({
          currentQuestionIndex: state.currentQuestionIndex - 1,
          questionTimes: withElapsedTime(state, state.currentQuestion()?.id, now),
          lastActivityTime: now,
        });
      },

      goToQuestion: (index) => {
        const state = get();
        if (state.isCompleted || index < 0 || index >= state.examQuestions.length) return;
        const now = Date.now();
        set({
          currentQuestionIndex: index,
          questionTimes: withElapsedTime(state, state.currentQuestion()?.id, now),
          lastActivityTime: now,
        });
      },

      finishExam: async () => {
        const state = get();
        const { attempt, answers, examQuestions, startTime } = state;
        if (!attempt || !startTime || state.isCompleted) return;

        const now = Date.now();
        // Marca el intento como cerrado de inmediato para evitar entregas duplicadas.
        set({ isCompleted: true, lastActivityTime: now });

        const times = withElapsedTime(state, state.currentQuestion()?.id, now);
        const result = scoreExam(
          answers,
          examQuestions,
          DEFAULT_SCORE_CONFIG,
          isExamMode(attempt.mode) ? attempt.mode : 'practica'
        );

        let trapCorrect = 0;
        let trapIncorrect = 0;
        let trapBlank = 0;
        for (const q of examQuestions) {
          if (q.source !== 'trampa-original') continue;
          const ans = answers.get(q.id);
          if (ans == null) trapBlank++;
          else if (ans === q.correct) trapCorrect++;
          else trapIncorrect++;
        }

        const trapTotal = trapCorrect + trapIncorrect + trapBlank;
        const updatedAttempt: Attempt = {
          ...attempt,
          finishedAt: now,
          durationSec: Math.floor((now - startTime) / 1000),
          correct: result.correct,
          incorrect: result.incorrect,
          blank: result.blank,
          scorePct: result.scorePct,
          passed: result.passed,
          trapCorrect,
          trapIncorrect,
          trapBlank,
          trapFallRate: trapTotal > 0 ? Math.round((trapIncorrect / trapTotal) * 100) : 0,
        };

        await saveAttempt(updatedAttempt);

        for (const q of examQuestions) {
          const ans = answers.get(q.id);
          const isCorrect = ans != null && ans === q.correct;
          const timeMs = times.get(q.id) ?? 0;
          await saveAnswer({
            attemptId: attempt.id,
            questionId: q.id,
            isTrap: q.source === 'trampa-original',
            selected: ans ?? null,
            correct: isCorrect,
            timeMs,
            markedForReview: state.markedForReview.has(q.id),
            changedAnswer: state.changedAnswers.get(q.id) ?? 0,
            topic: q.topic,
            at: now,
          });
          void get()
            .updateQuestionStats(q.id, isCorrect, timeMs, q.topic)
            .catch(() => undefined);
        }

        set({ attempt: updatedAttempt, isCompleted: true, lastActivityTime: now });
      },

      resumeExam: (attempt, answersRecord) => {
        const answers = new Map<number, AnswerOption>(
          Object.entries(answersRecord).map(([id, opt]) => [parseInt(id, 10), opt as AnswerOption])
        );
        const byId = new Map(get().bank.map((q) => [q.id, q]));
        const questions = attempt.questionIds
          .map((id) => byId.get(id))
          .filter((q): q is Question => q !== undefined);
        set({
          attempt,
          answers,
          examQuestions: questions.length > 0 ? questions : get().examQuestions,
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
          questionTimes: new Map(),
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
        const { answers, examQuestions, currentQuestionIndex } = get();
        const answered = Array.from(answers.values()).filter((a) => a != null).length;
        return {
          current: currentQuestionIndex + 1,
          total: examQuestions.length,
          answered,
        };
      },

      timeRemaining: () => {
        const { attempt, startTime } = get();
        if (!attempt || !startTime) return null;
        const limitMinutes = attempt.timeLimitMinutes > 0 ? attempt.timeLimitMinutes : 0;
        if (limitMinutes === 0) return null;
        const elapsed = Date.now() - startTime;
        return Math.max(0, limitMinutes * 60 * 1000 - elapsed);
      },

      isLastQuestion: () => {
        const { currentQuestionIndex, examQuestions } = get();
        return currentQuestionIndex >= examQuestions.length - 1;
      },

      passingScore: () => {
        const { attempt, examQuestions } = get();
        const mode = attempt && isExamMode(attempt.mode) ? attempt.mode : 'oficial';
        return passingScoreFor(mode, examQuestions.length);
      },

      updateQuestionStats: async (questionId, correct, timeMs, topic) => {
        const stats = await db.questionStats.get(questionId);
        const now = Date.now();
        const questionTopic =
          topic ?? get().bank.find((q) => q.id === questionId)?.topic ?? 'general';
        if (stats) {
          const newSeen = stats.seen + 1;
          const newAvg = (stats.avgTimeMs * stats.seen + timeMs) / newSeen;
          const newStreak = correct ? stats.streakCorrect + 1 : 0;
          let newBox = stats.box;
          if (correct && newBox < 5) newBox += 1;
          else if (!correct) newBox = 1;

          await saveQuestionStats({
            ...stats,
            topic: questionTopic,
            seen: newSeen,
            wrong: stats.wrong + (correct ? 0 : 1),
            avgTimeMs: newAvg,
            lastSeenAt: now,
            streakCorrect: newStreak,
            box: newBox,
          });
        } else {
          await saveQuestionStats({
            questionId,
            topic: questionTopic,
            seen: 1,
            wrong: correct ? 0 : 1,
            avgTimeMs: timeMs,
            lastSeenAt: now,
            streakCorrect: correct ? 1 : 0,
            box: correct ? 2 : 1,
          });
        }
      },
      loadAttempts: async () => getAttempts(),
      loadAttempt: async (id) => getAttempt(id),
      loadAnswers: async (attemptId) => getAnswersByAttempt(attemptId),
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
        questionTimes: Array.from(state.questionTimes.entries()),
        startTime: state.startTime,
        lastActivityTime: state.lastActivityTime,
        isCompleted: state.isCompleted,
        examQuestions: state.examQuestions,
        seed: state.seed,
      }),
      merge: (persisted, current) => rehydrateExamState(persisted, current),
    }
  )
);
