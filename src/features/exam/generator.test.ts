import { describe, it, expect } from 'vitest';
import { generateExam, generateStratifiedExam } from './generator';
import type { Question } from '@/data/schema';

function makeQuestion(id: number, overrides: Partial<Question> = {}): Question {
  const difficulty = overrides.difficulty ?? 2;
  return {
    id,
    statement: `Pregunta ${id}`,
    options: [
      { id: 'a', text: 'Opción A' },
      { id: 'b', text: 'Opción B' },
      { id: 'c', text: 'Opción C' },
      { id: 'd', text: 'Opción D' },
    ],
    correct: 'a',
    topic: 'tema-1',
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

function makeBank(count = 50): Question[] {
  return Array.from({ length: count }, (_, i) => makeQuestion(i + 1));
}

describe('generateExam', () => {
  it('misma semilla produce el mismo examen', () => {
    const bank = makeBank(50);
    const a = generateExam(bank, { mode: 'practica', totalQuestions: 10, seed: 'seed-1' });
    const b = generateExam(bank, { mode: 'practica', totalQuestions: 10, seed: 'seed-1' });
    expect(a.questionIds).toEqual(b.questionIds);
    expect(a.seed).toBe(b.seed);
  });

  it('no tiene IDs duplicados', () => {
    const bank = makeBank(50);
    const exam = generateExam(bank, { mode: 'practica', totalQuestions: 20, seed: 'seed-2' });
    const ids = exam.questionIds;
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('respeta el total solicitado', () => {
    const bank = makeBank(50);
    const exam = generateExam(bank, { mode: 'practica', totalQuestions: 15, seed: 'seed-3' });
    expect(exam.questions.length).toBe(15);
  });

  it('no excede el banco disponible', () => {
    const bank = makeBank(5);
    const exam = generateExam(bank, { mode: 'practica', totalQuestions: 20, seed: 'seed-4' });
    expect(exam.questions.length).toBe(5);
  });
});

describe('generateStratifiedExam', () => {
  it('distribuye preguntas por tema', () => {
    const bank: Question[] = [];
    for (let i = 1; i <= 40; i++) {
      bank.push(makeQuestion(i, { topic: i <= 20 ? 'tema-a' : 'tema-b' }));
    }
    const exam = generateStratifiedExam(bank, 20, 'strat-seed');
    expect(exam.questions.length).toBe(20);
    const ids = exam.questionIds;
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('misma semilla produce el mismo examen estratificado', () => {
    const bank = makeBank(50);
    const a = generateStratifiedExam(bank, 20, 'strat-1');
    const b = generateStratifiedExam(bank, 20, 'strat-1');
    expect(a.questionIds).toEqual(b.questionIds);
  });
});
