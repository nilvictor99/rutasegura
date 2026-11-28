/**
 * ExamScreen — Pantalla principal del examen.
 * Usa el store Zustand para la lógica y componentes reusables para la UI.
 * Diseño moderno con iconos de Lucide y tema claro/oscuro.
 */
import { lazy, Suspense, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useExamStore } from '@/features/exam/store';
import { QuestionCard } from './QuestionCard';
import { QuestionNavigator } from './QuestionNavigator';
import { ProgressIndicator } from './ProgressIndicator';
import { TrapBanner } from './TrapBanner';
import { Button } from '@/components/ui/button';
import { Clock, X } from 'lucide-react';

// El temporizador (y Ark UI por debajo) se carga solo al montar el examen,
// manteniéndolo fuera del bundle principal.
const Timer = lazy(() => import('./Timer').then((m) => ({ default: m.Timer })));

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
}

export function ExamScreen({ onFinish }: ExamScreenProps) {
  const {
    currentQuestion,
    examQuestions,
    answers,
    markedForReview,
    progress,
    timeRemaining,
    startTime,
    timeLimitMinutes,
    answerQuestion,
    markForReview,
    nextQuestion,
    prevQuestion,
    goToQuestion,
    finishExam,
    isLastQuestion,
  } = useExamStore();

  const remaining = timeRemaining();
  const isTimeUp = remaining !== null && remaining <= 0;
  const prog = progress();
  const current = prog.current;
  const total = prog.total;
  const answered = prog.answered;
  const currentQuestionValue = currentQuestion();
  const currentIndex = examQuestions.findIndex((q) => q.id === currentQuestionValue?.id);

  useEffect(() => {
    if (isTimeUp) {
      void finishExam();
    }
  }, [isTimeUp, finishExam]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      if (e.key !== ' ' && e.key !== 'ArrowRight') return;
      const active = document.activeElement;
      if (active instanceof HTMLButtonElement) return;
      e.preventDefault();
      if (!isLastQuestion()) nextQuestion();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isLastQuestion, nextQuestion]);

  if (isTimeUp) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-6">
        <div className="text-red-500 text-4xl mb-2">
          <X size={48} strokeWidth={2} />
        </div>
        <h2 className="text-xl font-bold text-foreground">Tiempo agotado</h2>
        <p className="text-muted-foreground mb-6">El examen ha finalizado automáticamente.</p>
        <Button onClick={onFinish} className="w-full">
          Ver resultados
        </Button>
      </div>
    );
  }

  if (examQuestions.length === 0 || !currentQuestionValue) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <div className="text-muted-foreground text-4xl mb-4">
          <Clock size={48} strokeWidth={2} />
        </div>
        <p className="text-muted-foreground">Cargando examen…</p>
      </div>
    );
  }

  const handleSelect = (option: 'a' | 'b' | 'c' | 'd') => {
    answerQuestion(currentQuestionValue.id, option);
    if (!isLastQuestion()) {
      nextQuestion();
    }
  };

  const handleFinish = () => {
    void finishExam();
    onFinish();
  };

  return (
    <div className="exam-screen max-w-4xl mx-auto w-full">
      <TrapBanner />

      <AnimatePresence mode="wait">
        <motion.div
          key="exam-header"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-3 px-4"
        >
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Simulacro oficial
            </span>
            <h2 className="text-lg font-semibold text-foreground">
              Pregunta {current} de {total}
            </h2>
          </div>
          <Suspense fallback={<TimerSkeleton />}>
            <Timer startTime={startTime ?? null} durationMinutes={timeLimitMinutes || 40} />
          </Suspense>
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
            showFeedback={false}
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
              <Button onClick={handleFinish}>Finalizar examen</Button>
            </div>
          </div>
          <p className="mt-2 text-center text-xs text-muted-foreground">⌨ Espacio o →: siguiente</p>
        </div>
      </AnimatePresence>
    </div>
  );
}
