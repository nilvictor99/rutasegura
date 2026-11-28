import { describe, it, expect } from 'vitest';
import { rehydrateExamState, type RehydratableExamState } from './persistence';

function baseState(): RehydratableExamState {
  return {
    answers: new Map(),
    markedForReview: new Set(),
    changedAnswers: new Map(),
    questionTimes: new Map(),
  };
}

describe('rehydrateExamState', () => {
  it('reconstruye Map y Set desde los arrays de sessionStorage', () => {
    const current = baseState();
    const result = rehydrateExamState(
      {
        answers: [
          [1, 'a'],
          [2, null],
        ],
        markedForReview: [2],
        changedAnswers: [[1, 2]],
        questionTimes: [[1, 5400]],
      },
      current
    );

    expect(result.answers.get(1)).toBe('a');
    expect(result.answers.get(2)).toBeNull();
    expect(result.markedForReview.has(2)).toBe(true);
    expect(result.changedAnswers.get(1)).toBe(2);
    expect(result.questionTimes.get(1)).toBe(5400);
    expect(current.answers.size).toBe(0);
  });

  it('respeta instancias Map y Set ya hidratadas', () => {
    const current: RehydratableExamState = {
      answers: new Map([[3, 'b']]),
      markedForReview: new Set([3]),
      changedAnswers: new Map([[3, 1]]),
      questionTimes: new Map([[3, 100]]),
    };
    const result = rehydrateExamState({}, current);
    expect(result.answers.get(3)).toBe('b');
    expect(result.markedForReview.has(3)).toBe(true);
  });

  it('usa el estado actual cuando los datos persistidos no son válidos', () => {
    const current = baseState();
    const result = rehydrateExamState(
      { answers: 'no-es-un-array', markedForReview: [1, 'x'] },
      current
    );
    expect(result.answers.size).toBe(0);
    expect(result.markedForReview.size).toBe(0);
  });
});
