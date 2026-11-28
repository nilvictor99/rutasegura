/**
 * Timer — Cuenta regresiva del examen.
 *
 * Usa el primitivo Countdown de shadcn/ui (`@/components/ui/timer`, sobre Ark UI)
 * y lo decora con un anillo de progreso, una barra inferior que se agota y estados
 * de color (normal → aviso → crítico) en el último minuto.
 *
 * Es a prueba de recargas: `startMs` se calcula con `remainingMsUntilDate` a partir
 * del `startTime` absoluto (persistido) y la duración, en lugar de un valor fijo.
 */
import { useCallback, useState } from 'react';
import { Card } from '@/components/ui/card';
import {
  Timer as TimerRoot,
  TimerArea,
  TimerItem,
  TimerSeparator,
  TimerItemGroup,
  remainingMsUntilDate,
} from '@/components/ui/timer';
import { Clock } from 'lucide-react';

interface TimerProps {
  startTime: number | null;
  durationMinutes: number;
  onTimeUp?: () => void;
}

const RING_RADIUS = 34;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function Timer({ startTime, durationMinutes = 40, onTimeUp }: TimerProps) {
  const totalMs = durationMinutes * 60 * 1000;
  const startMs = startTime ? remainingMsUntilDate(startTime + totalMs) : 0;

  const [remainingMs, setRemainingMs] = useState(startMs);

  const handleTick = useCallback((details: { value: number }) => {
    setRemainingMs(Math.max(0, details.value));
  }, []);

  if (!startTime) {
    return (
      <Card className="flex items-center gap-4 px-4 py-3">
        <div className="relative size-16 shrink-0">
          <svg className="size-full -rotate-90" viewBox="0 0 80 80">
            <circle
              cx="40"
              cy="40"
              r={RING_RADIUS}
              stroke="var(--muted)"
              strokeWidth="7"
              fill="none"
            />
          </svg>
          <span className="absolute inset-0 grid place-items-center text-muted-foreground">
            <Clock size={18} />
          </span>
        </div>
        <div className="flex flex-col leading-tight">
          <span className="font-mono text-xl font-semibold tracking-tight text-muted-foreground tabular-nums">
            --:--
          </span>
          <span className="text-xs text-muted-foreground">tiempo restante</span>
        </div>
      </Card>
    );
  }

  const progress = totalMs > 0 ? Math.max(0, Math.min(100, (remainingMs / totalMs) * 100)) : 0;
  const critical = remainingMs > 0 && remainingMs <= 60000;
  const warning = !critical && remainingMs > 0 && remainingMs <= 120000;
  const stateColor = critical
    ? 'var(--destructive)'
    : warning
      ? 'var(--timer-warning, #f59e0b)'
      : 'var(--foreground)';
  const label = critical ? 'Último minuto' : warning ? 'Quedan 2 min' : 'tiempo restante';

  return (
    <Card
      className={`relative flex items-center gap-4 overflow-hidden px-4 py-3 transition-all duration-300 ${
        critical ? 'ring-2 ring-destructive/30' : ''
      }`}
    >
      <div className="relative size-16 shrink-0">
        <svg className="size-full -rotate-90" viewBox="0 0 80 80">
          <circle
            cx="40"
            cy="40"
            r={RING_RADIUS}
            stroke="var(--muted)"
            strokeWidth="7"
            fill="none"
          />
          <circle
            cx="40"
            cy="40"
            r={RING_RADIUS}
            stroke={stateColor}
            strokeWidth="7"
            fill="none"
            strokeLinecap="round"
            style={{
              strokeDasharray: RING_CIRCUMFERENCE,
              strokeDashoffset: RING_CIRCUMFERENCE - (RING_CIRCUMFERENCE * progress) / 100,
              transition: 'stroke-dashoffset 0.4s ease, stroke 0.3s ease',
            }}
            className={critical ? 'animate-pulse' : ''}
          />
        </svg>
        <span className="absolute inset-0 grid place-items-center">
          {critical ? (
            <span className="size-2.5 rounded-full bg-destructive animate-pulse" />
          ) : (
            <span
              className="font-mono text-[11px] font-semibold tabular-nums"
              style={{ color: stateColor }}
            >
              {Math.round(progress)}
            </span>
          )}
        </span>
      </div>

      <TimerRoot
        key={startTime}
        countdown
        autoStart
        startMs={startMs}
        onTick={handleTick}
        onComplete={onTimeUp}
        className="flex flex-col items-start gap-0"
      >
        <TimerArea className="flex items-baseline gap-1">
          <TimerItemGroup orientation="horizontal" className="items-baseline">
            <TimerItem
              type="minutes"
              className="font-mono text-2xl font-semibold leading-none tracking-tight tabular-nums"
              style={{ color: stateColor }}
            />
          </TimerItemGroup>
          <TimerSeparator
            className="font-mono text-2xl font-semibold leading-none"
            style={{ color: stateColor }}
          >
            :
          </TimerSeparator>
          <TimerItemGroup orientation="horizontal" className="items-baseline">
            <TimerItem
              type="seconds"
              className="font-mono text-2xl font-semibold leading-none tracking-tight tabular-nums"
              style={{ color: stateColor }}
            />
          </TimerItemGroup>
        </TimerArea>
        <span
          className={`mt-1 text-[11px] font-medium uppercase tracking-wider ${
            critical ? 'text-destructive' : warning ? 'text-amber-600' : 'text-muted-foreground'
          }`}
        >
          {label}
        </span>
      </TimerRoot>

      {/* Barra inferior que se agota con el tiempo restante */}
      <div className="absolute inset-x-0 bottom-0 h-1 bg-muted/60">
        <div
          className="h-full rounded-r-full"
          style={{
            width: `${progress}%`,
            backgroundColor: stateColor,
            transition: 'width 0.4s ease, background-color 0.3s ease',
          }}
        />
      </div>

      {/* Región accesible: anuncia los momentos que importan */}
      <span className="sr-only" aria-live="polite">
        {critical ? 'Queda menos de un minuto' : ''}
      </span>
    </Card>
  );
}
