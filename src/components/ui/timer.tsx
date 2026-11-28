/**
 * Timer — primitivo de temporizador estilo shadcn/ui construido sobre Ark UI.
 *
 * Cuenta regresiva (`countdown`) o cronómetro, de días a milisegundos, con
 * controles (start/pause/resume/reset/restart) que colocas tú. Cada parte
 * expone `data-slot` para estilizar con utilidades de Tailwind.
 *
 * Uso (countdown de 5 min que arranca al renderizar):
 *   <Timer countdown autoStart startMs={5 * 60 * 1000}>
 *     <TimerArea>
 *       <TimerItem type="minutes" />
 *       <TimerSeparator />
 *       <TimerItem type="seconds" />
 *     </TimerArea>
 *   </Timer>
 */
import * as React from 'react';
import { Timer as TimerPrimitive, useTimer } from '@ark-ui/react/timer';
import { cn } from 'cn';

/** Milisegundos restantes hasta una fecha/instante dado (mínimo 0). */
export function remainingMsUntilDate(date: Date | number): number {
  const target = typeof date === 'number' ? date : date.getTime();
  return Math.max(0, target - Date.now());
}

function Timer({ className, ...props }: React.ComponentProps<typeof TimerPrimitive.Root>) {
  return (
    <TimerPrimitive.Root
      data-slot="timer"
      className={cn('flex flex-col items-center gap-2', className)}
      {...props}
    />
  );
}

function TimerArea({ className, ...props }: React.ComponentProps<typeof TimerPrimitive.Area>) {
  return (
    <TimerPrimitive.Area
      data-slot="timer-area"
      className={cn('flex items-center gap-2', className)}
      {...props}
    />
  );
}

function TimerItem({ className, ...props }: React.ComponentProps<typeof TimerPrimitive.Item>) {
  return (
    <TimerPrimitive.Item
      data-slot="timer-item"
      className={cn('tabular-nums', className)}
      {...props}
    />
  );
}

function TimerSeparator({
  className,
  ...props
}: React.ComponentProps<typeof TimerPrimitive.Separator>) {
  return (
    <TimerPrimitive.Separator
      data-slot="timer-separator"
      className={cn('text-muted-foreground', className)}
      {...props}
    />
  );
}

function TimerItemGroup({
  className,
  orientation = 'vertical',
  ...props
}: React.ComponentProps<'div'> & {
  orientation?: 'horizontal' | 'vertical';
}) {
  return (
    <div
      data-slot="timer-item-group"
      data-orientation={orientation}
      className={cn(
        'flex data-[orientation=vertical]:flex-col data-[orientation=horizontal]:flex-row data-[orientation=vertical]:items-center',
        className
      )}
      {...props}
    />
  );
}

function TimerItemLabel({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="timer-item-label"
      className={cn('text-xs text-muted-foreground', className)}
      {...props}
    />
  );
}

function TimerControl({
  className,
  ...props
}: React.ComponentProps<typeof TimerPrimitive.Control>) {
  return (
    <TimerPrimitive.Control
      data-slot="timer-control"
      className={cn('flex items-center gap-2', className)}
      {...props}
    />
  );
}

function TimerActionTrigger({
  className,
  ...props
}: React.ComponentProps<typeof TimerPrimitive.ActionTrigger>) {
  return (
    <TimerPrimitive.ActionTrigger
      data-slot="timer-action"
      className={cn('inline-flex items-center justify-center', className)}
      {...props}
    />
  );
}

type TimerButtonProps = Omit<React.ComponentProps<typeof TimerPrimitive.ActionTrigger>, 'action'>;

function TimerPlay(props: TimerButtonProps) {
  return <TimerActionTrigger action="start" {...props} />;
}

function TimerPause(props: TimerButtonProps) {
  return <TimerActionTrigger action="pause" {...props} />;
}

function TimerResume(props: TimerButtonProps) {
  return <TimerActionTrigger action="resume" {...props} />;
}

function TimerStart(props: TimerButtonProps) {
  return <TimerActionTrigger action="start" {...props} />;
}

function TimerReset(props: TimerButtonProps) {
  return <TimerActionTrigger action="reset" {...props} />;
}

function TimerRestart(props: TimerButtonProps) {
  return <TimerActionTrigger action="restart" {...props} />;
}

export {
  Timer,
  TimerArea,
  TimerItem,
  TimerSeparator,
  TimerItemGroup,
  TimerItemLabel,
  TimerControl,
  TimerActionTrigger,
  TimerPlay,
  TimerPause,
  TimerResume,
  TimerStart,
  TimerReset,
  TimerRestart,
  useTimer,
};
