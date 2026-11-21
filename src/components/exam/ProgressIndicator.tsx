/**
 * ProgressIndicator — Muestra el progreso del examen:
 * contador (X de Y), porcentaje y barra visual.
 */
interface ProgressIndicatorProps {
  current: number;
  total: number;
  answered: number;
  className?: string;
  showQuestionLabel?: boolean;
}

export function ProgressIndicator({
  current,
  total,
  answered,
  className,
  showQuestionLabel = true,
}: ProgressIndicatorProps) {
  const percentage = total > 0 ? Math.round((answered / total) * 100) : 0;

  return (
    <div className={`space-y-3 ${className ?? ''}`}>
      <div className="flex items-center justify-between">
        {showQuestionLabel ? (
          <span className="text-sm font-medium text-muted-foreground">
            Pregunta {current} de {total}
          </span>
        ) : (
          <span className="text-sm font-medium text-muted-foreground">Progreso</span>
        )}
        <span className="text-sm font-semibold text-foreground">{answered} respondidas</span>
      </div>

      <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
        <div
          className="bg-primary h-full transition-all duration-500"
          style={{ width: `${percentage}%` }}
        ></div>
      </div>

      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{percentage}% completado</span>
        <span>{total - answered} pendientes</span>
      </div>
    </div>
  );
}
