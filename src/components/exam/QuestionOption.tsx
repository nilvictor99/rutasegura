/**
 * QuestionOption — Componente reutilizable para una opción de respuesta
 * de opción múltiple en el examen.
 *
 * Estados:
 *  - default: no seleccionada
 *  - selected: seleccionada por el usuario (sin feedback aún)
 *  - correct: respuesta correcta (mostrada tras feedback)
 *  - incorrect: respuesta incorrecta seleccionada (mostrada tras feedback)
 */
import { useCallback } from 'react';
import { Check, X } from 'lucide-react';

type OptionStatus = 'default' | 'selected' | 'correct' | 'incorrect';

interface QuestionOptionProps {
  id: 'a' | 'b' | 'c' | 'd';
  text: string;
  status: OptionStatus;
  isCorrect: boolean;
  onSelect: (id: 'a' | 'b' | 'c' | 'd') => void;
}

const statusClasses: Record<OptionStatus, string> = {
  default: 'bg-muted/60 text-foreground hover:bg-muted',
  selected: 'bg-primary/10 text-foreground',
  correct: 'bg-green-50 text-green-800 dark:bg-green-900/20 dark:text-green-300',
  incorrect: 'bg-red-50 text-red-800 dark:bg-red-900/20 dark:text-red-300',
};

const badgeClasses: Record<OptionStatus, string> = {
  default: 'bg-card text-muted-foreground shadow-sm',
  selected: 'bg-primary text-primary-foreground',
  correct: 'bg-green-200 text-green-900 dark:bg-green-800 dark:text-green-100',
  incorrect: 'bg-red-200 text-red-900 dark:bg-red-800 dark:text-red-100',
};

export function QuestionOption({ id, text, status, isCorrect, onSelect }: QuestionOptionProps) {
  const handleClick = useCallback(() => {
    onSelect(id);
  }, [id, onSelect]);

  const isDisabled = status !== 'default';
  const labelMap: Record<string, string> = {
    a: 'A',
    b: 'B',
    c: 'C',
    d: 'D',
  };

  return (
    <button
      onClick={handleClick}
      disabled={isDisabled}
      aria-pressed={status === 'selected' || status === 'correct'}
      aria-current={isCorrect && status === 'correct' ? 'true' : undefined}
      className={`flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3.5 text-left transition-all duration-200 active:scale-[0.99] ${statusClasses[status]}`}
    >
      <span
        className={`grid size-7 shrink-0 place-items-center rounded-lg font-mono text-xs font-bold transition-colors ${badgeClasses[status]}`}
      >
        {labelMap[id]}
      </span>
      <span className="flex-1 text-sm font-medium leading-relaxed">{text}</span>
      {status === 'selected' && <Check size={16} className="shrink-0 text-primary" />}
      {status === 'correct' && (
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-green-200/70 px-2 py-0.5 text-[11px] font-semibold text-green-900 dark:bg-green-800/70 dark:text-green-100">
          <Check size={12} /> Correcta
        </span>
      )}
      {status === 'incorrect' && (
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-red-200/70 px-2 py-0.5 text-[11px] font-semibold text-red-900 dark:bg-red-800/70 dark:text-red-100">
          <X size={12} /> Incorrecta
        </span>
      )}
    </button>
  );
}
