/**
 * TrapBanner — Banner de advertencia para el Modo Trampa.
 * Diseño moderno con icono de Lucide y superficie rellena.
 */
import { AlertTriangle } from 'lucide-react';
import { useExamStore } from '@/features/exam/store';

export function TrapBanner() {
  const { attempt } = useExamStore();
  if (attempt?.mode !== 'trampa') return null;

  return (
    <div className="mb-6 flex items-start gap-3 rounded-2xl bg-amber-50 p-5 dark:bg-amber-900/15">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
        <AlertTriangle size={18} strokeWidth={2} />
      </span>
      <div>
        <h3 className="mb-1 font-heading text-sm font-medium tracking-tight text-amber-900 dark:text-amber-200">
          Modo Trampa · Entrenamiento (no oficial)
        </h3>
        <p className="text-sm leading-relaxed text-amber-700 dark:text-amber-300/90">
          Estas preguntas no afectan tu puntaje del simulacro oficial. Se usan para entrenar lectura
          atenta y discriminación fina.
        </p>
      </div>
    </div>
  );
}
