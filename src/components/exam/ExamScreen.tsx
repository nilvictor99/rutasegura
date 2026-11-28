/**
 * ExamScreen — Pantalla principal del examen.
 * Usa el store Zustand para la lógica y componentes reusables para la UI.
 */
import { lazy, Suspense, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useExamStore } from '@/features/exam/store';
import { QuestionCard } from './QuestionCard';
import { QuestionNavigator } from './QuestionNavigator';
import { ProgressIndicator } from './ProgressIndicator';
import { TrapBanner } from './TrapBanner';
import { Button } from '@/components/ui/button';
import { Clock, X } from 'lucide-react';

// El temporizador (y Ark UI por debajo) se carga solo al montar el examen.
const Timer = lazy(() => import('./Timer').then((m) => ({ default: m.Timer })));

const MODE_LABELS: Record<string, string> = {
  oficial: 'Simulacro oficial',
  practica: 'Práctica por tema',
  trampa: 'Entrenamiento de trampas',
  repaso: 'Repaso de errores',
};

function TimerSkeleton() {
  return (
    <div
      className="flex items-center gap-4 rounded-xl bg-card px-4 py-3 shadow-elev"
      aria-hidden="true"
    >
      <div className="size-16 shrink-0 animate-pulse rounded-full bg-muted" />
      <div className="flex flex-col gap-2">
        <div className="h-6 w-20 animate-pulse rounded bg-muted" />
        <div className="h-3 w-24 animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}

interface ExamScreenProps {
  onFinish: () => void;
  onTimeUp: () => void;
}

export function ExamScreen({ onFinish, onTimeUp }: ExamScreenProps) {
  const {
    attempt,
    currentQuestion,
    examQuestions,
    answers,
    markedForReview,
    progress,
    timeRemaining,
    startTime,
    answerQuestion,
    markForReview,
    nextQuestion,
    prevQuestion,
    goToQuestion,
    finishExam,
    isLastQuestion,
    isCompleted,
  } = useExamStore();

  const timeoutHandled = useRef(false);
  const hasTimer = (attempt?.timeLimitMinutes ?? 0) > 0;
  const remaining = timeRemaining();
  const isTimeUp = hasTimer && remaining !== null && remaining <= 0;
  const prog = progress();
  const current = prog.current;
  const total = prog.total;
  const answered = prog.answered;
  const currentQuestionValue = currentQuestion();
  const currentIndex = examQuestions.findIndex((q) => q.id === currentQuestionValue?.id);

  const handleTimeout = useCallback(() => {
    if (timeoutHandled.current || isCompleted) return;
    timeoutHandled.current = true;
    void finishExam().then(onTimeUp);
  }, [finishExam, isCompleted, onTimeUp]);

  useEffect(() => {
    if (isTimeUp) handleTimeout();
  }, [isTimeUp, handleTimeout]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key !== ' ' && e.key !== 'ArrowRight') return;
      const active = document.activeElement;
      if (active instanceof HTMLButtonElement || active instanceof HTMLInputElement) return;
      e.preventDefault();
      if (!isLastQuestion()) nextQuestion();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isLastQuestion, nextQuestion]);

  if (isTimeUp) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center p-6 text-center">
        <div className="mb-2 text-4xl text-red-500">
          <X size={48} strokeWidth={2} />
        </div>
        <h1 className="text-xl font-bold text-foreground">Tiempo agotado</h1>
        <p className="mb-6 text-muted-foreground">El examen ha finalizado automáticamente.</p>
        <Button onClick={onTimeUp} className="w-full">
          Ver resultados
        </Button>
      </div>
    );
  }

  if (examQuestions.length === 0 || !currentQuestionValue) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center">
        <div className="mb-4 text-4xl text-muted-foreground">
          <Clock size={48} strokeWidth={2} />
        </div>
        <p className="text-muted-foreground">Cargando examen…</p>
      </div>
    );
  }

  const handleSelect = (option: 'a' | 'b' | 'c' | 'd') => {
    answerQuestion(currentQuestionValue.id, option);
    if (!isLastQuestion()) nextQuestion();
  };

  return (
    <div className="exam-screen mx-auto w-full max-w-4xl">
      <TrapBanner />

      <AnimatePresence mode="wait">
        <motion.div
          key="exam-header"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="mb-6 flex flex-col justify-between gap-3 px-4 md:flex-row md:items-center"
        >
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {MODE_LABELS[attempt?.mode ?? 'oficial']}
            </span>
            <h1 className="text-lg font-semibold text-foreground">
              Pregunta {current} de {total}
            </h1>
          </div>
          {hasTimer ? (
            <Suspense fallback={<TimerSkeleton />}>
              <Timer
                startTime={startTime ?? null}
                durationMinutes={attempt?.timeLimitMinutes ?? 40}
                onTimeUp={handleTimeout}
              />
            </Suspense>
          ) : (
            <div className="rounded-xl bg-card px-4 py-3 text-sm text-muted-foreground shadow-elev">
              Sin límite de tiempo
            </div>
          )}
        </motion.div>

        <motion.div
          key="exam-progress"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="mb-4"
        >
          <ProgressIndicator
            current={current}
            total={total}
            answered={answered}
            showQuestionLabel={false}
          />
        </motion.div>

        <motion.div
          key="exam-content"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="mb-6"
        >
          <QuestionCard
            question={currentQuestionValue}
            selected={answers.get(currentQuestionValue.id) ?? null}
            onSelect={handleSelect}
            onMark={() => markForReview(currentQuestionValue.id)}
            marked={markedForReview.has(currentQuestionValue.id)}
            showFeedback={attempt?.mode === 'practica'}
          />
        </motion.div>

        <div className="exam-footer mt-6 rounded-2xl bg-card p-4 shadow-elev">
          <QuestionNavigator
            questions={examQuestions}
            currentIndex={Math.max(0, currentIndex)}
            answers={answers}
            marked={markedForReview}
            onGoTo={goToQuestion}
          />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
            <span className="text-sm text-muted-foreground">
              {answered} de {total} respondidas
            </span>
            <div className="flex gap-2">
              <Button variant="outline" disabled={current <= 1} onClick={prevQuestion}>
                Anterior
              </Button>
              <Button variant="outline" disabled={isLastQuestion()} onClick={nextQuestion}>
                Siguiente
              </Button>
              <Button onClick={onFinish}>Finalizar examen</Button>
            </div>
          </div>
          <p className="mt-2 text-center text-xs text-muted-foreground">⌨ Espacio o →: siguiente</p>
        </div>
      </AnimatePresence>
    </div>
  );
}
