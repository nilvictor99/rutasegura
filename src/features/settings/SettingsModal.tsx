import { Check, Minus, Monitor, Moon, Plus, Sun } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal, ModalHeader, ModalBody } from '@/components/ui/modal';
import { useExamStore } from '@/features/exam/store';
import { useTheme, type Theme } from '@/components/ui/theme-provider';

const THEMES: { value: Theme; label: string; icon: ReactNode }[] = [
  { value: 'light', label: 'Claro', icon: <Sun size={16} strokeWidth={2} /> },
  { value: 'dark', label: 'Oscuro', icon: <Moon size={16} strokeWidth={2} /> },
  { value: 'system', label: 'Sistema', icon: <Monitor size={16} strokeWidth={2} /> },
];

const MIN_TIME_LIMIT = 10;
const MAX_TIME_LIMIT = 40;
const STEP_TIME_LIMIT = 5;

interface TimeLimitControlProps {
  value: number;
  onChange: (value: number) => void;
}

function TimeLimitControl({ value, onChange }: TimeLimitControlProps) {
  return (
    <div className="flex items-center gap-2 rounded-xl bg-muted/60 p-1.5">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => onChange(value - STEP_TIME_LIMIT)}
        disabled={value <= MIN_TIME_LIMIT}
        aria-label="Reducir el tiempo límite"
      >
        <Minus size={16} />
      </Button>
      <Input
        type="number"
        value={value}
        min={MIN_TIME_LIMIT}
        max={MAX_TIME_LIMIT}
        step={STEP_TIME_LIMIT}
        onChange={(e) => onChange(Number(e.target.value) || MIN_TIME_LIMIT)}
        className="w-24 bg-card text-center font-semibold"
      />
      <Button
        variant="ghost"
        size="icon"
        onClick={() => onChange(value + STEP_TIME_LIMIT)}
        disabled={value >= MAX_TIME_LIMIT}
        aria-label="Incrementar el tiempo límite"
      >
        <Plus size={16} />
      </Button>
    </div>
  );
}

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { theme, setTheme } = useTheme();
  const { timeLimitMinutes, setTimeLimitMinutes } = useExamStore();
  const [timeLimit, setTimeLimit] = useState(timeLimitMinutes);

  const applyTimeLimit = (next: number) => {
    const clamped = Math.min(
      MAX_TIME_LIMIT,
      Math.max(MIN_TIME_LIMIT, Math.round(next / STEP_TIME_LIMIT) * STEP_TIME_LIMIT)
    );
    setTimeLimit(clamped);
    setTimeLimitMinutes(clamped);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalHeader title="Ajustes" subtitle="Personaliza tu experiencia de estudio" />
      <ModalBody>
        <div className="space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Tema
            </p>
            <div className="space-y-1">
              {THEMES.map(({ value, label, icon }) => {
                const active = theme === value;
                return (
                  <Button
                    key={value}
                    variant={active ? 'secondary' : 'ghost'}
                    aria-pressed={active}
                    className="w-full justify-start gap-3"
                    onClick={() => setTheme(value)}
                  >
                    {icon}
                    {label}
                    {active && <Check size={16} className="ml-auto text-foreground" />}
                  </Button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 border-t border-border/60 pt-5">
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Tiempo límite del simulacro
              </span>
              <span className="text-lg font-semibold tracking-tight text-foreground">
                {timeLimit} min
              </span>
            </div>
            <TimeLimitControl value={timeLimit} onChange={applyTimeLimit} />
            <p className="text-xs text-muted-foreground">
              Entre {MIN_TIME_LIMIT} y {MAX_TIME_LIMIT} minutos, en pasos de {STEP_TIME_LIMIT}.
            </p>
          </div>
        </div>
      </ModalBody>
    </Modal>
  );
}
