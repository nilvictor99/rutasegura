import Dexie, { Table } from 'dexie';
import type { Attempt, AnswerLog, QuestionStats, Question, TrapQuestion } from '@/data/schema';

export class RutaSeguraDB extends Dexie {
  questions: Table<Question, number>;
  attempts: Table<Attempt, string>;
  answers: Table<AnswerLog, number>;
  questionStats: Table<QuestionStats, number>;
  settings: Table<Record<string, unknown>, string>;
  meta: Table<{ key: string; value: unknown }, string>;
  traps: Table<TrapQuestion, number>;

  constructor() {
    super('RutaSeguraDB');
    this.version(1).stores({
      questions: '++id, topic, signFamily, difficulty',
      attempts: '++id, startedAt, mode, passed',
      answers: '++id, attemptId, questionId, topic, at',
      questionStats: '++questionId, topic, box',
      settings: 'key',
      meta: 'key',
      traps: '++id, trapType, baseQuestionId',
    });

    this.questions = this.table('questions');
    this.attempts = this.table('attempts');
    this.answers = this.table('answers');
    this.questionStats = this.table('questionStats');
    this.settings = this.table('settings');
    this.meta = this.table('meta');
    this.traps = this.table('traps');
  }
}

export const db = new RutaSeguraDB();

export async function saveAttempt(attempt: Omit<Attempt, 'id'> & { id?: string }): Promise<string> {
  const id = attempt.id ?? `attempt-${Date.now()}`;
  await db.attempts.put({ ...attempt, id });
  return id;
}

export async function saveAnswer(log: Omit<AnswerLog, 'id'>): Promise<number> {
  return db.answers.add({ ...log, at: Date.now() });
}

export async function getAttempts(limit = 50): Promise<Attempt[]> {
  return db.attempts.orderBy('startedAt').reverse().limit(limit).toArray();
}

export async function getAttempt(id: string): Promise<Attempt | undefined> {
  return db.attempts.get(id);
}

export async function getAnswersByAttempt(attemptId: string): Promise<AnswerLog[]> {
  return db.answers.where('attemptId').equals(attemptId).toArray();
}

export async function getQuestionStats(): Promise<QuestionStats[]> {
  return db.questionStats.toArray();
}

export async function saveQuestionStats(stats: QuestionStats): Promise<void> {
  await db.questionStats.put(stats);
}

export async function getSettings(): Promise<Record<string, unknown>> {
  const rows = await db.settings.toArray();
  return Object.fromEntries(rows.map((r) => [r.key, r.value])) as Record<string, unknown>;
}

export async function setSetting(key: string, value: unknown): Promise<void> {
  await db.settings.put({ key, value });
}

export async function setBankVersion(version: string): Promise<void> {
  await db.meta.put({ key: 'bankVersion', value: version }, 'bankVersion');
}

export async function getBankVersion(): Promise<string | undefined> {
  const row = await db.meta.get('bankVersion');
  return row?.value as string | undefined;
}
