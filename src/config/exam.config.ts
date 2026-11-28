export const EXAM_CONFIG = {
  oficial: {
    totalQuestions: 40,
    passingScore: 35,
    passRatio: 0.875,
    timeLimitMinutes: 40,
    allowBackNavigation: true,
    allowMarkForReview: true,
  },
  practica: {
    totalQuestions: 20,
    passRatio: 0.7,
    timeLimitMinutes: null,
    showFeedbackImmediately: true,
  },
  trampa: {
    totalQuestions: 10,
    passRatio: 0.7,
    timeLimitMinutes: 20,
    showFeedbackImmediately: false,
  },
  repaso: {
    totalQuestions: 20,
    passRatio: 0.7,
    source: 'failedQuestions',
  },
} as const;

export type ExamMode = keyof typeof EXAM_CONFIG;

/**
 * Umbral de aciertos para alcanzar la meta de un modo.
 * El modo oficial usa 35/40; los demás usan un 70% orientativo.
 */
export function passingScoreFor(mode: ExamMode, total: number): number {
  const config = EXAM_CONFIG[mode];
  if ('passingScore' in config && total === config.totalQuestions) {
    return config.passingScore;
  }
  return Math.ceil(total * config.passRatio);
}
