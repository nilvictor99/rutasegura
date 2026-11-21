/**
 * Tests de componente para ProgressIndicator.
 */
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ProgressIndicator } from './ProgressIndicator';

describe('ProgressIndicator', () => {
  it('debe mostrar el progreso correctamente', () => {
    render(<ProgressIndicator current={5} total={20} answered={10} />);
    expect(screen.getByText('Pregunta 5 de 20')).toBeInTheDocument();
    expect(screen.getByText('10 respondidas')).toBeInTheDocument();
    expect(screen.getByText('50% completado')).toBeInTheDocument();
    expect(screen.getByText('10 pendientes')).toBeInTheDocument();
  });

  it('debe mostrar 0% cuando no hay preguntas respondidas', () => {
    render(<ProgressIndicator current={1} total={10} answered={0} />);
    expect(screen.getByText('0% completado')).toBeInTheDocument();
  });

  it('debe mostrar 100% cuando todas están respondidas', () => {
    render(<ProgressIndicator current={10} total={10} answered={10} />);
    expect(screen.getByText('100% completado')).toBeInTheDocument();
    expect(screen.getByText('0 pendientes')).toBeInTheDocument();
  });

  it('debe renderizar la barra de progreso con ancho proporcional', () => {
    const { container } = render(<ProgressIndicator current={1} total={10} answered={5} />);
    const progressBar = container.querySelector('div[style*="width: 50%"]');
    expect(progressBar).toBeInTheDocument();
  });
});
