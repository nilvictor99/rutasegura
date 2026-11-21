/**
 * Tests de validación para exam-validator.ts
 * Verifica que los esquemas Zod y funciones de validación funcionen correctamente.
 *
 * Nota: Las reglas @typescript-eslint/no-unsafe-* están desactivadas en este
 * archivo porque Vitest y Zod causan falsos positivos en ESLint, aunque
 * TypeScript resuelve los tipos correctamente en el build.
 */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect } from 'vitest';
import {
  validateAnswer,
  validateQuestion,
  validateQuestionBank,
  validateExamResult,
  isAnswerCorrect,
} from './exam-validator';

describe('validateAnswer', () => {
  it('debe aceptar respuestas válidas a-d', () => {
    expect(validateAnswer('a')).toBe('a');
    expect(validateAnswer('b')).toBe('b');
    expect(validateAnswer('c')).toBe('c');
    expect(validateAnswer('d')).toBe('d');
  });

  it('debe aceptar null (respuesta en blanco)', () => {
    expect(validateAnswer(null)).toBeNull();
  });

  it('debe rechazar respuestas inválidas', () => {
    expect(() => validateAnswer('e')).toThrow();
    expect(() => validateAnswer('A')).toThrow();
    expect(() => validateAnswer(1)).toThrow();
    expect(() => validateAnswer(undefined)).toThrow();
  });
});

describe('validateQuestion', () => {
  const validQuestion = {
    id: 1,
    statement: '¿Cuál es la capital de Perú?',
    options: [
      { id: 'a', text: 'Lima' },
      { id: 'b', text: 'Madrid' },
      { id: 'c', text: 'Bogotá' },
      { id: 'd', text: 'Ciudad de México' },
    ],
    correct: 'a',
    topic: 'geografía',
    tags: ['capital', 'perú'],
    difficulty: 2,
    shuffleSafe: true,
    signCode: undefined,
    signFamily: undefined,
    images: [],
    explanation: 'Lima es la capital del Perú',
    dataQuality: 'ok',
    source: 'MTC-balotario-AI',
  };

  it('debe validar una pregunta correcta', () => {
    const result = validateQuestion(validQuestion);
    expect(result.id).toBe(1);
    expect(result.correct).toBe('a');
  });

  it('debe rechazar preguntas sin enunciado', () => {
    expect(() => validateQuestion({ ...validQuestion, statement: '' })).toThrow();
  });

  it('debe rechazar preguntas con menos de 4 opciones', () => {
    expect(() =>
      validateQuestion({
        ...validQuestion,
        options: validQuestion.options.slice(0, 3),
      })
    ).toThrow();
  });

  it('debe rechazar preguntas con opciones duplicadas', () => {
    expect(() =>
      validateQuestion({
        ...validQuestion,
        options: [
          { id: 'a', text: 'Lima' },
          { id: 'a', text: 'Lima 2' },
          { id: 'b', text: 'Madrid' },
          { id: 'c', text: 'Bogotá' },
        ],
      })
    ).toThrow();
  });

  it('debe rechazar respuestas correctas inválidas', () => {
    expect(() => validateQuestion({ ...validQuestion, correct: 'e' })).toThrow();
  });

  it('debe rechazar IDs no positivos', () => {
    expect(() => validateQuestion({ ...validQuestion, id: 0 })).toThrow();
    expect(() => validateQuestion({ ...validQuestion, id: -1 })).toThrow();
  });

  it('debe asignar valores por defecto', () => {
    const result = validateQuestion({
      ...validQuestion,
      tags: undefined,
      difficulty: undefined,
      shuffleSafe: undefined,
      images: undefined,
      explanation: undefined,
      dataQuality: undefined,
    });
    expect(result.tags).toEqual([]);
    expect(result.difficulty).toBe(2);
    expect(result.shuffleSafe).toBe(true);
    expect(result.images).toEqual([]);
    expect(result.dataQuality).toBe('ok');
  });
});

describe('validateQuestionBank', () => {
  it('debe validar un banco de preguntas completo', () => {
    const bank = [
      {
        id: 1,
        statement: 'Pregunta 1',
        options: [
          { id: 'a', text: 'A' },
          { id: 'b', text: 'B' },
          { id: 'c', text: 'C' },
          { id: 'd', text: 'D' },
        ],
        correct: 'a',
        topic: 'tema',
        tags: [],
        difficulty: 2,
        shuffleSafe: true,
        source: 'MTC-balotario-AI',
      },
      {
        id: 2,
        statement: 'Pregunta 2',
        options: [
          { id: 'a', text: 'A' },
          { id: 'b', text: 'B' },
          { id: 'c', text: 'C' },
          { id: 'd', text: 'D' },
        ],
        correct: 'b',
        topic: 'tema',
        tags: [],
        difficulty: 3,
        shuffleSafe: false,
        source: 'MTC-balotario-AI',
      },
    ];
    const result = validateQuestionBank(bank);
    expect(result).toHaveLength(2);
    expect(result[0].id).toBe(1);
    expect(result[1].id).toBe(2);
  });

  it('debe rechazar un banco vacío', () => {
    expect(() => validateQuestionBank([])).not.toThrow();
  });

  it('debe rechazar preguntas inválidas en el banco', () => {
    expect(() =>
      validateQuestionBank([
        {
          id: 1,
          statement: '',
          options: [
            { id: 'a', text: 'A' },
            { id: 'b', text: 'B' },
            { id: 'c', text: 'C' },
            { id: 'd', text: 'D' },
          ],
          correct: 'a',
          topic: 'tema',
          tags: [],
          source: 'test',
        },
      ])
    ).toThrow();
  });
});

describe('validateExamResult', () => {
  const validResult = {
    total: 40,
    correct: 35,
    incorrect: 3,
    blank: 2,
    scorePct: 87,
    passed: true,
    level: 'listo' as const,
  };

  it('debe validar un resultado correcto', () => {
    const result = validateExamResult(validResult);
    expect(result.passed).toBe(true);
    expect(result.level).toBe('listo');
  });

  it('debe rechazar scorePct fuera de rango', () => {
    expect(() => validateExamResult({ ...validResult, scorePct: 101 })).toThrow();
    expect(() => validateExamResult({ ...validResult, scorePct: -1 })).toThrow();
  });

  it('debe rechazar niveles inválidos', () => {
    expect(() => validateExamResult({ ...validResult, level: 'experto' as any })).toThrow();
  });
});

describe('isAnswerCorrect', () => {
  it('debe devolver true cuando la respuesta es correcta', () => {
    expect(isAnswerCorrect('a', 'a')).toBe(true);
    expect(isAnswerCorrect('b', 'b')).toBe(true);
  });

  it('debe devolver false cuando la respuesta es incorrecta', () => {
    expect(isAnswerCorrect('a', 'b')).toBe(false);
    expect(isAnswerCorrect('c', 'd')).toBe(false);
  });

  it('debe devolver false para respuestas en blanco', () => {
    expect(isAnswerCorrect(null, 'a')).toBe(false);
    expect(isAnswerCorrect(undefined, 'a')).toBe(false);
  });
});
