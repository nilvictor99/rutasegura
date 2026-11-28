import type { Question } from '@/data/schema';
import { passingScoreFor, type ExamMode } from '@/config/exam.config';

export interface ScoreConfig {
  pointsPerCorrect: number;
  penaltyPerIncorrect: number;
}

export const DEFAULT_SCORE_CONFIG: ScoreConfig = {
  pointsPerCorrect: 1,
  penaltyPerIncorrect: 0,
};

export interface ScoreResult {
  total: number;
  correct: number;
  incorrect: number;
  blank: number;
  scorePct: number;
  passed: boolean;
  level: 'critico' | 'en-riesgo' | 'casi-listo' | 'listo';
}

export function scoreExam(
  answers: Map<number, 'a' | 'b' | 'c' | 'd' | null>,
  questions: Question[],
  config: ScoreConfig = DEFAULT_SCORE_CONFIG,
  mode: ExamMode = 'oficial'
): ScoreResult {
  let correct = 0;
  let incorrect = 0;
  let blank = 0;

  for (const q of questions) {
    const ans = answers.get(q.id);
    if (ans == null) {
      blank++;
    } else if (ans === q.correct) {
      correct++;
    } else {
      incorrect++;
    }
  }

  const total = questions.length;
  const rawScore = correct * config.pointsPerCorrect - incorrect * config.penaltyPerIncorrect;
  const scorePct = total > 0 ? Math.round((rawScore / total) * 100) : 0;
  const passed = total > 0 && correct >= passingScoreFor(mode, total);

  let level: ScoreResult['level'];
  if (scorePct < 60) level = 'critico';
  else if (scorePct < 80) level = 'en-riesgo';
  else if (scorePct < 88) level = 'casi-listo';
  else level = 'listo';

  return { total, correct, incorrect, blank, scorePct, passed, level };
}
