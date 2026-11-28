import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Timer } from './Timer';

describe('Timer', () => {
  it('muestra marcador de espera cuando no hay startTime', () => {
    render(<Timer startTime={null} durationMinutes={40} />);
    expect(screen.getByText('--:--')).toBeInTheDocument();
  });

  it('renderiza minutos y segundos al iniciar una cuenta regresiva', () => {
    const startTime = Date.now() + 10 * 60 * 1000;
    render(<Timer startTime={startTime} durationMinutes={40} />);

    const area = screen.getByRole('timer');
    expect(area).toBeInTheDocument();
    // Minutos y segundos se muestran como dos dígitos.
    const values = area.querySelectorAll('[data-slot="timer-item"]');
    expect(values).toHaveLength(2);
    values.forEach((v) => expect(v.textContent).toMatch(/^\d{2}$/));
  });
});
