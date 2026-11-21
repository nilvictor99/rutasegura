import { z } from 'zod';

export const OptionSchema = z.object({
  id: z.enum(['a', 'b', 'c', 'd']),
  text: z.string(),
});

export const QuestionSchema = z.object({
  id: z.number(),
  statement: z.string(),
  rawStatement: z.string().optional(),
  options: z.array(OptionSchema).length(4),
  correct: z.enum(['a', 'b', 'c', 'd']),
  topic: z.string(),
  tags: z.array(z.string()),
  signCode: z.string().optional(),
  signFamily: z.enum(['R', 'P', 'I']).optional(),
  images: z
    .array(
      z.object({
        src: z.string(),
        alt: z.string(),
        role: z.enum(['statement', 'option']),
      })
    )
    .default([]),
  difficulty: z.number().min(1).max(3).default(2),
  shuffleSafe: z.boolean().default(true),
  flags: z.object({
    negation: z.boolean().default(false),
    allOrNone: z.boolean().default(false),
    combo: z.boolean().default(false),
    fillBlank: z.boolean().default(false),
    similarTo: z.array(z.number()).optional().default([]),
  }),
  explanation: z.string().optional(),
  dataQuality: z.enum(['ok', 'incompleta', 'revisar']).default('ok'),
  notes: z.string().optional(),
  source: z.string(),
});

export const TrapQuestionSchema = QuestionSchema.omit({ source: true }).extend({
  source: z.literal('trampa-original'),
  baseQuestionId: z.number(),
  trapType: z.enum([
    'negacion',
    'casi-correcta',
    'senal-gemela',
    'todas-ninguna',
    'numero-enganonoso',
    'lectura-atenta',
    'contexto-visual',
  ]),
  trapRationale: z.string(),
  reviewed: z.boolean(),
});

export type Option = z.infer<typeof OptionSchema>;
export type Question = z.infer<typeof QuestionSchema>;
export type TrapQuestion = z.infer<typeof TrapQuestionSchema>;

export interface Attempt {
  id: string;
  mode: 'oficial' | 'practica' | 'trampa' | 'repaso';
  startedAt: number;
  finishedAt?: number;
  durationSec: number;
  total: number;
  correct: number;
  incorrect: number;
  blank: number;
  scorePct: number;
  passed: boolean | null;
  questionIds: number[];
  configSnapshot: Record<string, unknown>;
  seed: string;
  trapCorrect: number;
  trapIncorrect: number;
  trapBlank: number;
  trapFallRate: number;
  timeLimitMinutes: number;
}

export interface AnswerLog {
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
