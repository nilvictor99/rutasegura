/**
 * QuestionNavigator — Navegador de preguntas en cuadrícula.
 * Muestra el estado de cada pregunta: respondida, marcada, actual, pendiente.
 * Diseño moderno con superficies rellenas y badge de estado.
 */
interface QuestionNavigatorProps {
  questions: { id: number }[];
  currentIndex: number;
  answers: Map<number, 'a' | 'b' | 'c' | 'd' | null>;
  marked: Set<number>;
  onGoTo: (index: number) => void;
  className?: string;
}

const CELL_SIZE = 40;

export function QuestionNavigator({
  questions,
  currentIndex,
  answers,
  marked,
  onGoTo,
  className,
}: QuestionNavigatorProps) {
  const cellStyle = {
    width: CELL_SIZE,
    height: CELL_SIZE,
  };

  return (
    <div className={`space-y-3 ${className ?? ''}`}>
      <div className="mb-2 flex items-center justify-between px-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Navegador de preguntas
        </span>
        <span className="text-xs font-semibold text-foreground">
          {currentIndex + 1} / {questions.length}
        </span>
      </div>

      <div
        className="grid grid-cols-7 gap-1.5 p-2 sm:grid-cols-10 md:grid-cols-12"
        role="grid"
        aria-label="Preguntas del examen"
      >
        {questions.map((q, i) => {
          const answered = answers.has(q.id) && answers.get(q.id) !== null;
          const isMarked = marked.has(q.id);
          const isCurrent = i === currentIndex;

          let statusClass: string;

          if (answered) {
            statusClass =
              'bg-green-50 text-green-700 hover:bg-green-100 dark:bg-green-900/25 dark:text-green-300 dark:hover:bg-green-900/40';
          } else if (isMarked) {
            statusClass =
              'bg-amber-100 text-amber-800 hover:bg-amber-200 dark:bg-amber-900/25 dark:text-amber-300 dark:hover:bg-amber-900/40';
          } else {
            statusClass = 'bg-muted text-muted-foreground hover:bg-secondary hover:text-foreground';
          }

          const ringClass = isCurrent ? 'ring-2 ring-primary' : '';

          return (
            <button
              key={q.id}
              onClick={() => onGoTo(i)}
              role="gridcell"
              aria-selected={isCurrent}
              aria-label={`Pregunta ${i + 1}${answered ? ', respondida' : ''}${isMarked ? ', marcada' : ''}`}
              className={`flex items-center justify-center rounded-xl transition-all duration-200 ${statusClass} ${ringClass}`}
              style={cellStyle}
            >
              <span className="text-sm font-bold">{i + 1}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-green-500" />
          Respondida
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-amber-500" />
          Marcada
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-muted-foreground/30" />
          Pendiente
        </span>
      </div>
    </div>
  );
}
