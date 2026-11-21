/**
 * Validación de datos para cuestionarios de examen.
 * Esquemas Zod para garantizar integridad de respuestas y preguntas.
 */
import { z } from 'zod';

/**
 * Esquema de una respuesta de opción múltiple.
 * Permite null para respuestas en blanco.
 */
export const AnswerSchema = z.union([
  z.literal('a'),
  z.literal('b'),
  z.literal('c'),
  z.literal('d'),
  z.null(),
]);

export type Answer = z.infer<typeof AnswerSchema>;

/**
 * Esquema de una opción de pregunta.
 */
export const QuestionOptionSchema = z.object({
  id: z.enum(['a', 'b', 'c', 'd']),
  text: z.string().min(1, 'El texto de la opción no puede estar vacío'),
});

export type QuestionOption = z.infer<typeof QuestionOptionSchema>;

/**
 * Esquema de una pregunta completa.
 */
export const QuestionSchema = z.object({
  id: z.number().int().positive('El ID debe ser un número positivo'),
  statement: z.string().min(1, 'El enunciado no puede estar vacío'),
  options: z
    .array(QuestionOptionSchema)
    .length(4, 'Debe haber exactamente 4 opciones')
    .refine(
      (opts) => {
        const ids = opts.map((o) => o.id);
        return new Set(ids).size === 4;
      },
      { message: 'Las opciones deben tener IDs únicos (a, b, c, d)' }
    ),
  correct: z.enum(['a', 'b', 'c', 'd']),
  topic: z.string().min(1, 'El tema es requerido'),
  tags: z.array(z.string()).default([]),
  difficulty: z.number().int().min(1).max(3).default(2),
  shuffleSafe: z.boolean().default(true),
  signCode: z.string().optional(),
  signFamily: z.enum(['R', 'P', 'I']).optional(),
  images: z.array(z.object({ src: z.string(), alt: z.string() })).default([]),
  explanation: z.string().optional(),
  dataQuality: z.enum(['ok', 'incompleta', 'revisar']).default('ok'),
  source: z.string().min(1, 'La fuente es requerida'),
});

export type ValidatedQuestion = z.infer<typeof QuestionSchema>;

/**
 * Esquema del resultado de un examen.
 */
export const ExamResultSchema = z.object({
  total: z.number().int().positive(),
  correct: z.number().int().nonnegative(),
  incorrect: z.number().int().nonnegative(),
  blank: z.number().int().nonnegative(),
  scorePct: z.number().min(0).max(100),
  passed: z.boolean(),
  level: z.enum(['critico', 'en-riesgo', 'casi-listo', 'listo']),
});

export type ExamResult = z.infer<typeof ExamResultSchema>;

/**
 * Valida una respuesta individual.
 */
export function validateAnswer(value: unknown): Answer {
  return AnswerSchema.parse(value);
}

/**
 * Valida una pregunta completa.
 * Lanza si los datos son inválidos.
 */
export function validateQuestion(data: unknown): ValidatedQuestion {
  return QuestionSchema.parse(data);
}

/**
 * Valida un array de preguntas.
 */
export function validateQuestionBank(data: unknown): ValidatedQuestion[] {
  return z.array(QuestionSchema).parse(data);
}

/**
 * Valida el resultado de un examen.
 */
export function validateExamResult(data: unknown): ExamResult {
  return ExamResultSchema.parse(data);
}

/**
 * Verifica si una respuesta es correcta comparando con la clave oficial.
 */
export function isAnswerCorrect(
  answer: Answer | null | undefined,
  correct: 'a' | 'b' | 'c' | 'd'
): boolean {
  if (answer === null || answer === undefined) return false;
  return answer === correct;
}
