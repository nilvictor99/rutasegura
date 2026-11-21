/**
 * Tests de componente para QuestionOption.
 *
 * Nota: Las reglas @typescript-eslint/no-unsafe-* están desactivadas en este
 * archivo porque Vitest causa falsos positivos en ESLint, aunque TypeScript
 * resuelve los tipos correctamente en el build.
 */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QuestionOption } from './QuestionOption';

describe('QuestionOption', () => {
  const onSelect = vi.fn();

  beforeEach(() => {
    onSelect.mockClear();
  });

  it('debe renderizar la opción con su letra y texto', () => {
    render(
      <QuestionOption
        id="a"
        text="Opción de prueba"
        status="default"
        isCorrect={false}
        onSelect={onSelect}
      />
    );
    expect(screen.getByRole('button', { name: /A/ })).toBeInTheDocument();
    expect(screen.getByText('Opción de prueba')).toBeInTheDocument();
  });

  it('debe llamar onSelect al hacer clic', () => {
    render(
      <QuestionOption
        id="b"
        text="Opción B"
        status="default"
        isCorrect={false}
        onSelect={onSelect}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /Opción B/ }));
    expect(onSelect).toHaveBeenCalledWith('b');
  });

  it('debe mostrar estado correcto cuando está seleccionada y es correcta', () => {
    render(
      <QuestionOption
        id="c"
        text="Opción C"
        status="correct"
        isCorrect={true}
        onSelect={onSelect}
      />
    );
    const btn = screen.getByRole('button', { name: /Opción C/ });
    expect(btn).toHaveClass('bg-green-50');
    expect(btn).toHaveClass('text-green-800');
  });

  it('debe mostrar estado incorrecto cuando está seleccionada y es incorrecta', () => {
    render(
      <QuestionOption
        id="d"
        text="Opción D"
        status="incorrect"
        isCorrect={false}
        onSelect={onSelect}
      />
    );
    const btn = screen.getByRole('button', { name: /Opción D/ });
    expect(btn).toHaveClass('bg-red-50');
    expect(btn).toHaveClass('text-red-800');
  });

  it('debe estar deshabilitada cuando no está en estado default', () => {
    render(
      <QuestionOption
        id="a"
        text="Opción A"
        status="correct"
        isCorrect={true}
        onSelect={onSelect}
      />
    );
    expect(screen.getByRole('button', { name: /Opción A/ })).toBeDisabled();
  });

  it('debe estar habilitada cuando está en estado default', () => {
    render(
      <QuestionOption
        id="a"
        text="Opción A"
        status="default"
        isCorrect={false}
        onSelect={onSelect}
      />
    );
    expect(screen.getByRole('button', { name: /Opción A/ })).not.toBeDisabled();
  });
});
