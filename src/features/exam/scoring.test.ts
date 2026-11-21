import { describe, it, expect } from 'vitest';
import { scoreExam, DEFAULT_SCORE_CONFIG } from './scoring';
import type { Question } from '@/data/schema';

function makeQuestion(id: number, overrides: Partial<Question> = {}): Question {
  const difficulty = overrides.difficulty ?? 2;
  return {
    id,
    statement: `Pregunta ${id}`,
    options: [
      { id: 'a', text: 'A' },
      { id: 'b', text: 'B' },
      { id: 'c', text: 'C' },
      { id: 'd', text: 'D' },
    ],
    correct: 'a',
    topic: 'tema',
    tags: [],
    images: [],
    difficulty,
    shuffleSafe: true,
    flags: { negation: false, allOrNone: false, combo: false, fillBlank: false, similarTo: [] },
    dataQuality: 'ok',
    source: 'MTC-balotario-AI',
    ...overrides,
  };
}

describe('scoreExam', () => {
  it('calcula puntuación correcta', () => {
    const questions = [makeQuestion(1), makeQuestion(2), makeQuestion(3)];
    const answers = new Map<number, 'a' | 'b' | 'c' | 'd' | null>([
      [1, 'a'], // correcta
      [2, 'b'], // incorrecta
      [3, null], // en blanco
    ]);
    const result = scoreExam(answers, questions, DEFAULT_SCORE_CONFIG);
    expect(result.total).toBe(3);
    expect(result.correct).toBe(1);
    expect(result.incorrect).toBe(1);
    expect(result.blank).toBe(1);
    expect(result.scorePct).toBe(33);
  });

  it('aprobado con 35 de 40', () => {
    const questions = Array.from({ length: 40 }, (_, i) => makeQuestion(i + 1));
    const answers = new Map<number, 'a' | 'b' | 'c' | 'd' | null>();
    for (let i = 1; i <= 35; i++) answers.set(i, 'a' as const);
    for (let i = 36; i <= 40; i++) answers.set(i, 'b' as const);
    const result = scoreExam(answers, questions, DEFAULT_SCORE_CONFIG);
    expect(result.passed).toBe(true);
    expect(result.scorePct).toBe(88);
  });

  it('desaprobado con menos de 35', () => {
    const questions = Array.from({ length: 40 }, (_, i) => makeQuestion(i + 1));
    const answers = new Map<number, 'a' | 'b' | 'c' | 'd' | null>();
    for (let i = 1; i <= 34; i++) answers.set(i, 'a' as const);
    for (let i = 35; i <= 40; i++) answers.set(i, 'b' as const);
    const result = scoreExam(answers, questions, DEFAULT_SCORE_CONFIG);
    expect(result.passed).toBe(false);
  });

  it('nivel crítico por debajo de 60%', () => {
    const questions = Array.from({ length: 20 }, (_, i) => makeQuestion(i + 1));
    const answers = new Map<number, 'a' | 'b' | 'c' | 'd' | null>();
    for (let i = 1; i <= 10; i++) answers.set(i, 'a' as const);
    const result = scoreExam(answers, questions, DEFAULT_SCORE_CONFIG);
    expect(result.level).toBe('critico');
  });
});
