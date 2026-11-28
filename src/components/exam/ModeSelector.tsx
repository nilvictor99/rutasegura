/** Selector de modo de estudio con navegación por teclado y temas dinámicos. */
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useExamStore } from '@/features/exam/store';
import { EXAM_CONFIG, type ExamMode } from '@/config/exam.config';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ClipboardList, PlayCircle, AlertTriangle, RefreshCw, Info } from 'lucide-react';
import type { Question } from '@/data/schema';

const MODES: {
  id: ExamMode;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
}[] = [
  {
    id: 'oficial',
    title: 'Simulacro oficial',
    subtitle: '40 preguntas · tiempo configurable · 35 para aprobar',
    icon: <ClipboardList size={22} strokeWidth={2} />,
  },
  {
    id: 'practica',
    title: 'Práctica por tema',
    subtitle: '20 preguntas · sin tiempo · retroalimentación inmediata',
    icon: <PlayCircle size={22} strokeWidth={2} />,
  },
  {
    id: 'trampa',
    title: 'Modo Trampa',
    subtitle: '10 preguntas · 20 minutos · entrena lectura atenta',
    icon: <AlertTriangle size={22} strokeWidth={2} />,
  },
  {
    id: 'repaso',
    title: 'Repaso de errores',
    subtitle: 'Preguntas falladas previamente',
    icon: <RefreshCw size={22} strokeWidth={2} />,
  },
];

interface ModeSelectorProps {
  onStart: () => void;
  bank: Question[];
  trapBank: Question[];
}

export function ModeSelector({ onStart, bank, trapBank }: ModeSelectorProps) {
  const [selectedMode, setSelectedMode] = useState<ExamMode>('oficial');
  const [selectedTopic, setSelectedTopic] = useState('todos');
  const [failedCount, setFailedCount] = useState(0);
  const { startExam, loadQuestionStats, timeLimitMinutes } = useExamStore();

  const topics = Array.from(new Set(bank.map((q) => q.topic))).sort();
  const mode = MODES.find((m) => m.id === selectedMode)!;

  useEffect(() => {
    void loadQuestionStats().then((stats) => {
      setFailedCount(stats.filter((s) => s.wrong > 0).length);
    });
  }, [loadQuestionStats]);

  const selectMode = (id: ExamMode) => setSelectedMode(id);

  const handleOptionKeyDown = (event: React.KeyboardEvent<HTMLDivElement>, index: number) => {
    const forward = event.key === 'ArrowRight' || event.key === 'ArrowDown';
    const backward = event.key === 'ArrowLeft' || event.key === 'ArrowUp';
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      selectMode(MODES[index].id);
    } else if (forward || backward) {
      event.preventDefault();
      const next = (index + (forward ? 1 : -1) + MODES.length) % MODES.length;
      selectMode(MODES[next].id);
      document.querySelectorAll<HTMLElement>('[data-mode-option]')[next]?.focus();
    }
  };

  const handleStart = async () => {
    const failedIds =
      selectedMode === 'repaso'
        ? (await loadQuestionStats()).filter((s) => s.wrong > 0).map((s) => s.questionId)
        : undefined;
    startExam({
      mode: selectedMode,
      totalQuestions: EXAM_CONFIG[selectedMode].totalQuestions,
      bank,
      trapBank,
      failedIds,
      topic: selectedTopic === 'todos' ? undefined : selectedTopic,
      timeLimitMinutes,
    });
    onStart();
  };

  const description =
    selectedMode === 'oficial'
      ? `Examen de ${EXAM_CONFIG.oficial.totalQuestions} preguntas con tiempo configurable. Requiere ${EXAM_CONFIG.oficial.passingScore} respuestas correctas para aprobar.`
      : selectedMode === 'practica'
        ? 'Practica sin presión de tiempo y con la respuesta correcta visible después de cada pregunta. Elige un tema para enfocarte.'
        : selectedMode === 'trampa'
          ? `Entrena tu atención con ${trapBank.length} preguntas trampa diseñadas para detectar descuidos. No afecta tu puntaje oficial.`
          : failedCount > 0
            ? `Repasa las ${failedCount} preguntas que has fallado en intentos anteriores.`
            : 'Aún no hay errores registrados: se usará el balotario completo mientras tanto.';

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-4">
      <div className="py-6 text-center">
        <h1 className="mb-2 text-3xl font-semibold tracking-tight text-foreground">
          Elige un modo de estudio
        </h1>
        <p className="text-pretty text-muted-foreground">
          Todos los modos usan el balotario oficial del MTC ({bank.length} preguntas).
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2" role="radiogroup" aria-label="Modos de estudio">
        {MODES.map((m, index) => {
          const isSelected = selectedMode === m.id;
          return (
            <Card
              key={m.id}
              data-mode-option
              role="radio"
              aria-checked={isSelected}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => selectMode(m.id)}
              onKeyDown={(event) => handleOptionKeyDown(event, index)}
              className={`group cursor-pointer p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-elev-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                isSelected ? 'shadow-elev-lg ring-2 ring-primary/60' : 'shadow-elev'
              }`}
            >
              <div
                className={`mb-4 grid size-12 place-items-center rounded-xl transition-colors ${
                  isSelected
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground group-hover:text-foreground'
                }`}
              >
                {m.icon}
              </div>
              <h2 className="mb-1 font-heading text-base font-medium tracking-tight text-foreground">
                {m.title}
              </h2>
              <p className="text-sm text-muted-foreground">{m.subtitle}</p>
            </Card>
          );
        })}
      </div>

      {selectedMode === 'practica' && (
        <label className="block space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Tema de práctica
          </span>
          <select
            value={selectedTopic}
            onChange={(event) => setSelectedTopic(event.target.value)}
            className="w-full rounded-xl bg-card px-4 py-2.5 text-sm text-foreground shadow-elev outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <option value="todos">Todos los temas</option>
            {topics.map((topic) => (
              <option key={topic} value={topic}>
                {topic}
              </option>
            ))}
          </select>
        </label>
      )}

      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          className="rounded-2xl bg-muted/60 p-5"
        >
          <div className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-card text-muted-foreground shadow-sm">
              <Info size={18} strokeWidth={2} />
            </span>
            <div>
              <h2 className="mb-1 font-heading text-sm font-medium tracking-tight text-foreground">
                {mode.title}
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="pt-4">
        <Button size="lg" onClick={() => void handleStart()} className="w-full px-8 md:w-auto">
          Comenzar {mode.title.toLowerCase()}
        </Button>
      </div>
    </div>
  );
}
