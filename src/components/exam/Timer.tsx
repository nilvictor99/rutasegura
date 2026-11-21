/**
 * Timer — Cronómetro con círculo de progreso animado.
 *
 * Recibe startTime (timestamp absoluto de inicio) y durationMinutes (duración en minutos).
 * Gestiona su propio estado interno con setInterval para evitar problemas de
 * dependencias cambiantes en useEffect.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Card } from '@/components/ui/card';

interface TimerProps {
  startTime: number | null;
  durationMinutes: number;
  onTimeUp?: () => void;
}

export function Timer({ startTime, durationMinutes = 40, onTimeUp }: TimerProps) {
  const [display, setDisplay] = useState<string>('--:--');
  const [critical, setCritical] = useState(false);
  const [progress, setProgress] = useState(100);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const onTimeUpRef = useRef(onTimeUp);
  useEffect(() => {
    onTimeUpRef.current = onTimeUp;
  }, [onTimeUp]);

  const tick = useCallback(() => {
    if (!startTime) {
      setDisplay('--:--');
      setCritical(false);
      setProgress(100);
      return;
    }

    const now = Date.now();
    const ms = startTime + durationMinutes * 60 * 1000 - now;

    if (ms <= 0) {
      setDisplay('00:00');
      setCritical(false);
      setProgress(0);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      onTimeUpRef.current?.();
      return;
    }

    const totalSec = Math.ceil(ms / 1000);
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    setDisplay(`${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`);
    setCritical(ms <= 60000);
    setProgress(Math.max(0, Math.round((ms / (durationMinutes * 60 * 1000)) * 100)));
  }, [startTime, durationMinutes]);

  useEffect(() => {
    // Inicializar pantalla inmediatamente al montar
    // eslint-disable-next-line react-hooks/set-state-in-effect
    tick();

    if (!startTime) return;

    intervalRef.current = setInterval(tick, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [tick, startTime]);

  return (
    <Card className="flex items-center gap-4 px-4 py-3 transition-all duration-300">
      <div className="relative w-16 h-16">
        <svg className="w-full h-full transform -rotate-90">
          <circle cx="40" cy="40" r="36" stroke="var(--muted)" strokeWidth="8" fill="none" />
          <circle
            cx="40"
            cy="40"
            r="36"
            stroke={critical ? 'var(--destructive)' : 'var(--foreground)'}
            strokeWidth="8"
            fill="none"
            strokeLinecap="round"
            style={{
              strokeDasharray: 226,
              strokeDashoffset: 226 - (226 * progress) / 100,
              transition: 'stroke-dashoffset 0.3s ease',
            }}
            className={critical ? 'animate-pulse' : ''}
          />
        </svg>
        <span className="absolute inset-0 grid place-items-center">
          <span
            className={`text-[10px] font-bold uppercase tracking-wide ${
              critical ? 'text-red-600' : 'text-muted-foreground'
            }`}
          >
            {critical ? '!' : 'min'}
          </span>
        </span>
      </div>
      <div className="flex flex-col leading-tight">
        <span
          className={`font-mono text-base font-semibold tracking-tight ${
            critical ? 'animate-pulse text-red-600' : 'text-foreground'
          }`}
        >
          {display}
        </span>
        <span className="text-xs text-muted-foreground">
          {critical ? 'Último minuto' : 'tiempo restante'}
        </span>
      </div>
    </Card>
  );
}
