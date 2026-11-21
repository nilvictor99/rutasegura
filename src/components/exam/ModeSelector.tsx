/**
 * ModeSelector — Selector de modo de estudio con diseño moderno y iconos de Lucide.
 */
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useExamStore } from '@/features/exam/store';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ClipboardList, PlayCircle, AlertTriangle, RefreshCw, Info } from 'lucide-react';
import type { Question } from '@/data/schema';

const MODES: {
  id: string;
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
    subtitle: '15 preguntas · 20 minutos · entrena lectura atenta',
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
  bank: Record<string, unknown>;
}

export function ModeSelector({ onStart, bank }: ModeSelectorProps) {
  const [selectedMode, setSelectedMode] = useState<'oficial' | 'practica' | 'trampa' | 'repaso'>(
    'oficial'
  );
  const { startExam, timeLimitMinutes } = useExamStore();

  const mode = MODES.find((m) => m.id === selectedMode)!;

  const handleStart = () => {
    const total = selectedMode === 'oficial' ? 40 : selectedMode === 'trampa' ? 15 : 20;
    const questions = Object.values(bank) as Question[];
    startExam({
      mode: selectedMode,
      totalQuestions: total,
      bank: questions,
      timeLimitMinutes: selectedMode === 'oficial' ? timeLimitMinutes : undefined,
    });
    onStart();
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-4">
      <div className="py-6 text-center">
        <h1 className="mb-2 text-3xl font-semibold tracking-tight text-foreground">
          Elige un modo de estudio
        </h1>
        <p className="text-pretty text-muted-foreground">
          Todos los modos usan el balotario oficial del MTC (200 preguntas).
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2" role="radiogroup" aria-label="Modos de estudio">
        {MODES.map((m) => {
          const isSelected = selectedMode === m.id;
          return (
            <Card
              key={m.id}
              role="radio"
              aria-checked={isSelected}
              onClick={() => setSelectedMode(m.id as 'oficial' | 'practica' | 'trampa' | 'repaso')}
              className={`group cursor-pointer p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-elev-lg ${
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
              <h3 className="mb-1 font-heading text-base font-medium tracking-tight text-foreground">
                {m.title}
              </h3>
              <p className="text-sm text-muted-foreground">{m.subtitle}</p>
            </Card>
          );
        })}
      </div>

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
              <h4 className="mb-1 font-heading text-sm font-medium tracking-tight text-foreground">
                {mode.title}
              </h4>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {selectedMode === 'oficial'
                  ? 'Examen completo con tiempo límite configurable y puntuación oficial. Requiere 35 respuestas correctas de 40 para aprobar.'
                  : selectedMode === 'practica'
                    ? 'Practica sin presión de tiempo con feedback inmediato después de cada pregunta.'
                    : selectedMode === 'trampa'
                      ? 'Entrena tu atención con preguntas trampa diseñadas para detectar descuidos. No afecta tu puntaje oficial.'
                      : 'Repasa solo las preguntas que has fallado en intentos anteriores.'}
              </p>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="pt-4">
        <Button size="lg" onClick={handleStart} className="w-full px-8 md:w-auto">
          Comenzar {mode.title.toLowerCase()}
        </Button>
      </div>
    </div>
  );
}
