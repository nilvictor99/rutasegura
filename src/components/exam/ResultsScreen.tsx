/**
 * ResultsScreen — Pantalla de resultados del examen.
 * Muestra puntaje, nivel, detalle por tema y revisión de respuestas.
 */
import { motion } from 'framer-motion';
import { useExamStore } from '@/features/exam/store';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Trophy, CheckCircle, X, AlertTriangle, RotateCcw, House } from 'lucide-react';

interface ResultsScreenProps {
  onBack: () => void;
  onRestart: () => void;
}

export function ResultsScreen({ onBack, onRestart }: ResultsScreenProps) {
  const { attempt, examQuestions, answers, passingScore } = useExamStore();

  if (!attempt) return null;

  const passed = attempt.passed ?? false;
  const scorePct = attempt.scorePct;
  const isOfficial = attempt.mode === 'oficial';
  const statusTitle = isOfficial
    ? passed
      ? '¡Aprobado!'
      : 'Desaprobado'
    : passed
      ? '¡Meta alcanzada!'
      : 'Sigue practicando';

  const reviewByTopic = examQuestions.reduce(
    (acc, q) => {
      const ans = answers.get(q.id);
      const correct = ans === q.correct;
      const topic = q.topic;
      if (!acc[topic]) acc[topic] = { correct: 0, total: 0 };
      acc[topic].total++;
      if (correct) acc[topic].correct++;
      return acc;
    },
    {} as Record<string, { correct: number; total: number }>
  );

  const detailRows: { label: string; value: string | number; tone: string }[] = [
    { label: 'Correctas', value: attempt.correct, tone: 'text-green-700 dark:text-green-400' },
    { label: 'Incorrectas', value: attempt.incorrect, tone: 'text-red-700 dark:text-red-400' },
    { label: 'En blanco', value: attempt.blank, tone: 'text-amber-700 dark:text-amber-400' },
    {
      label: 'Tiempo',
      value: `${Math.floor(attempt.durationSec / 60)}:${String(attempt.durationSec % 60).padStart(2, '0')}`,
      tone: 'text-foreground',
    },
    {
      label: isOfficial ? 'Umbral oficial' : 'Meta del modo',
      value: `${passingScore()} correctas`,
      tone: 'text-foreground',
    },
  ];

  return (
    <div className="mx-auto max-w-2xl space-y-5 p-4">
      <div
        className={`rounded-2xl p-10 text-center shadow-elev ${
          passed ? 'bg-green-50 dark:bg-green-900/15' : 'bg-red-50 dark:bg-red-900/15'
        }`}
      >
        <span
          className={`mx-auto mb-5 grid size-16 place-items-center rounded-2xl shadow-sm ${
            passed
              ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300'
              : 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'
          }`}
        >
          {passed ? <Trophy size={30} strokeWidth={2} /> : <X size={30} strokeWidth={2} />}
        </span>
        <motion.div
          animate={{ scale: [0, 1], opacity: [0, 1] }}
          transition={{ duration: 0.6 }}
          className="text-4xl font-semibold tracking-tight"
        >
          {scorePct}%
        </motion.div>
        <h1
          className={`mt-1 font-heading text-xl font-medium tracking-tight ${
            passed ? 'text-green-800 dark:text-green-400' : 'text-red-800 dark:text-red-400'
          }`}
        >
          {statusTitle}
        </h1>
        <p className="mt-2 text-muted-foreground">
          {attempt.correct} de {attempt.total} respuestas correctas
        </p>
        {!isOfficial && (
          <p className="mt-1 text-xs text-muted-foreground">
            Entrenamiento: no equivale a la aprobación oficial del MTC.
          </p>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-2 font-heading text-base font-medium tracking-tight text-foreground">
            Detalle
          </h2>
          <div className="divide-y divide-border/60">
            {detailRows.map(({ label, value, tone }) => (
              <div key={label} className="flex justify-between py-2 text-sm">
                <span className="text-muted-foreground">{label}</span>
                <span className={`font-semibold ${tone}`}>{value}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-5">
          <h2 className="mb-3 font-heading text-base font-medium tracking-tight text-foreground">
            Rendimiento por tema
          </h2>
          <div className="space-y-3">
            {Object.entries(reviewByTopic).map(([topic, stats]) => {
              const pct = Math.round((stats.correct / stats.total) * 100);
              return (
                <div key={topic} className="text-sm">
                  <div className="mb-1 flex justify-between">
                    <span className="text-muted-foreground">{topic}</span>
                    <span className="font-semibold text-foreground">
                      {stats.correct}/{stats.total}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-foreground transition-all duration-700"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {attempt.mode === 'trampa' && (
        <Card className="bg-amber-50 p-6 dark:bg-amber-900/10">
          <h2 className="mb-3 flex items-center gap-2 font-heading text-base font-medium tracking-tight text-amber-900 dark:text-amber-300">
            <AlertTriangle size={20} strokeWidth={2} />
            Estadísticas de trampa
          </h2>
          <div className="divide-y divide-amber-900/10 dark:divide-amber-300/10">
            <div className="flex justify-between py-2 text-sm">
              <span className="text-amber-700 dark:text-amber-300">Caída en trampa</span>
              <span className="font-semibold text-amber-800 dark:text-amber-300">
                {attempt.trapFallRate}%
              </span>
            </div>
            <div className="flex justify-between py-2 text-sm">
              <span className="text-amber-700 dark:text-amber-300">Trampas superadas</span>
              <span className="font-semibold text-green-700 dark:text-green-400">
                {attempt.trapCorrect}
              </span>
            </div>
            <div className="flex justify-between py-2 text-sm">
              <span className="text-amber-700 dark:text-amber-300">Trampas falladas</span>
              <span className="font-semibold text-red-700 dark:text-red-400">
                {attempt.trapIncorrect}
              </span>
            </div>
            <div className="flex justify-between py-2 text-sm">
              <span className="text-amber-700 dark:text-amber-300">Sin responder</span>
              <span className="font-semibold text-amber-600 dark:text-amber-400">
                {attempt.trapBlank}
              </span>
            </div>
          </div>
          <p className="mt-3 text-xs text-amber-600 dark:text-amber-400">
            Índice de caída en trampa = trampas falladas / trampas vistas. Cuanto menor, mejor.
          </p>
        </Card>
      )}

      <Card className="p-5">
        <h2 className="mb-4 font-heading text-base font-medium tracking-tight text-foreground">
          Revisión de respuestas
        </h2>
        <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
          {examQuestions.map((q) => {
            const ans = answers.get(q.id);
            const correct = ans === q.correct;
            return (
              <div
                key={q.id}
                className="flex items-start gap-3 rounded-xl bg-muted/50 p-3 transition-colors hover:bg-muted"
              >
                <span
                  className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold ${
                    correct
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300'
                      : 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400'
                  }`}
                >
                  {correct ? (
                    <CheckCircle size={16} strokeWidth={2} />
                  ) : (
                    <X size={16} strokeWidth={2} />
                  )}
                </span>
                <div className="flex-1">
                  <p className="mb-1 text-sm font-medium text-foreground">
                    P{q.id}. {q.statement}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Tu respuesta:{' '}
                    {ans ? (
                      <span
                        className={`font-semibold ${
                          correct
                            ? 'text-green-700 dark:text-green-400'
                            : 'text-red-700 dark:text-red-400'
                        }`}
                      >
                        {ans.toUpperCase()}
                      </span>
                    ) : (
                      <span className="text-amber-700 dark:text-amber-400">En blanco</span>
                    )}
                    {correct ? '' : ' · '}
                    {!correct && (
                      <>
                        Correcta:{' '}
                        <span className="font-semibold text-green-700 dark:text-green-400">
                          {q.correct.toUpperCase()}
                        </span>
                      </>
                    )}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button onClick={onRestart} className="flex-1">
          <RotateCcw size={16} data-icon="inline-start" />
          Nuevo examen
        </Button>
        <Button variant="outline" onClick={onBack} className="flex-1">
          <House size={16} data-icon="inline-start" />
          Volver al inicio
        </Button>
      </div>
    </div>
  );
}
