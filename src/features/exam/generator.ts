import type { Question } from '@/data/schema';
import { shuffleSeed } from '@/lib/shuffle';

export interface ExamOptions {
  mode: 'oficial' | 'practica' | 'trampa' | 'repaso';
  totalQuestions?: number;
  topic?: string;
  sourceIds?: number[]; // para repaso: ids de preguntas falladas
  seed?: string;
  includeTraps?: boolean;
}

export interface GeneratedExam {
  seed: string;
  mode: ExamOptions['mode'];
  questionIds: number[];
  questions: Question[];
}

let idCounter = 0;

export function generateExam(bank: Question[], options: ExamOptions): GeneratedExam {
  const { mode, totalQuestions = 20, topic, sourceIds, includeTraps = false } = options;

  const seed = options.seed ?? `exam-${Date.now()}-${idCounter++}`;

  // Filtrar banco según modo y filtros
  let candidates = bank.filter((q) => {
    if (topic && q.topic !== topic) return false;
    if (!includeTraps && q.source === 'trampa-original') return false;
    return true;
  });

  if (sourceIds?.length) {
    candidates = candidates.filter((q) => sourceIds.includes(q.id));
  }

  if (candidates.length === 0) {
    throw new Error(
      `No hay preguntas disponibles para el modo ${mode}${topic ? ` (tema: ${topic})` : ''}`
    );
  }

  const count = Math.min(totalQuestions, candidates.length);

  // Seleccionar con Fisher-Yates semillado
  const selected = shuffleSeed(candidates, seed).slice(0, count);

  // Barajar opciones solo si shuffleSafe permite
  const finalQuestions = selected.map((q) => {
    if (!q.shuffleSafe) return q;
    const opts = shuffleSeed(q.options, `${seed}-${q.id}`);
    // Buscar la nueva posición de la respuesta correcta
    const correctOpt = opts.find((o) => o.id === q.correct);
    const newCorrect = correctOpt ? correctOpt.id : q.correct;
    return { ...q, options: opts, correct: newCorrect };
  });

  return {
    seed,
    mode,
    questionIds: finalQuestions.map((q) => q.id),
    questions: finalQuestions,
  };
}

export function generateStratifiedExam(
  bank: Question[],
  totalQuestions: number,
  seed?: string
): GeneratedExam {
  const s = seed ?? `strat-${Date.now()}`;

  // Agrupar por tema
  const byTopic = new Map<string, Question[]>();
  for (const q of bank) {
    if (q.source === 'trampa-original') continue;
    const arr = byTopic.get(q.topic) ?? [];
    arr.push(q);
    byTopic.set(q.topic, arr);
  }

  const topics = Array.from(byTopic.keys());
  const perTopic = Math.max(1, Math.floor(totalQuestions / topics.length));
  const selected: Question[] = [];

  for (const [topic, questions] of byTopic) {
    const take = Math.min(perTopic, questions.length);
    const picked = shuffleSeed(questions, `${s}-${topic}`).slice(0, take);
    selected.push(...picked);
  }

  // Rellenar si faltan por redondeo
  if (selected.length < totalQuestions) {
    const remaining = bank.filter(
      (q) => !selected.some((sq) => sq.id === q.id) && q.source !== 'trampa-original'
    );
    const need = totalQuestions - selected.length;
    selected.push(...shuffleSeed(remaining, `${s}-fill`).slice(0, need));
  }

  return {
    seed: s,
    mode: 'oficial',
    questionIds: selected.map((q) => q.id),
    questions: selected,
  };
}
