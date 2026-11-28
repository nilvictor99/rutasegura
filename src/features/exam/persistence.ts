export type AnswerOption = 'a' | 'b' | 'c' | 'd' | null;

export interface RehydratableExamState {
  answers: Map<number, AnswerOption>;
  markedForReview: Set<number>;
  changedAnswers: Map<number, number>;
  questionTimes: Map<number, number>;
}

function isPairArray(value: unknown): value is [unknown, unknown][] {
  return Array.isArray(value) && value.every((entry) => Array.isArray(entry) && entry.length >= 2);
}

function isNumberArray(value: unknown): value is number[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'number');
}

export function toNumberMap<T>(value: unknown, fallback: Map<number, T>): Map<number, T> {
  if (value instanceof Map) {
    return new Map(value as Map<number, T>);
  }
  if (isPairArray(value)) {
    return new Map<number, T>(
      value
        .filter(([key]) => typeof key === 'number')
        .map(([key, entryValue]) => [key as number, entryValue as T])
    );
  }
  return new Map(fallback);
}

export function toNumberSet(value: unknown, fallback: Set<number>): Set<number> {
  if (value instanceof Set) {
    return new Set(value as Set<number>);
  }
  if (isNumberArray(value)) {
    return new Set(value);
  }
  return new Set(fallback);
}

/** Restaura Map/Set serializados por Zustand persist como arrays. */
export function rehydrateExamState<T extends RehydratableExamState>(
  persisted: unknown,
  current: T
): T {
  if (typeof persisted !== 'object' || persisted === null) return current;

  const stored = persisted as Partial<T> & Partial<Record<keyof RehydratableExamState, unknown>>;
  return {
    ...current,
    ...stored,
    answers: toNumberMap(stored.answers, current.answers),
    markedForReview: toNumberSet(stored.markedForReview, current.markedForReview),
    changedAnswers: toNumberMap(stored.changedAnswers, current.changedAnswers),
    questionTimes: toNumberMap(stored.questionTimes, current.questionTimes),
  };
}
