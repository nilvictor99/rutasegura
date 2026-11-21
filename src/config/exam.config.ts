export const EXAM_CONFIG = {
  oficial: {
    totalQuestions: 40,
    passingScore: 35,
    timeLimitMinutes: 40,
    allowBackNavigation: true,
    allowMarkForReview: true,
  },
  practica: {
    totalQuestions: 20,
    timeLimitMinutes: null,
    showFeedbackImmediately: true,
  },
  trampa: {
    totalQuestions: 15,
    timeLimitMinutes: 20,
    showFeedbackImmediately: false,
  },
  repaso: {
    totalQuestions: 20,
    source: 'failedQuestions',
  },
} as const;

export type ExamMode = keyof typeof EXAM_CONFIG;
