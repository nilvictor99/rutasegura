/**
 * Tests de componente para QuestionNavigator.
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
import { render, fireEvent } from '@testing-library/react';
import { QuestionNavigator } from './QuestionNavigator';

describe('QuestionNavigator', () => {
  const questions = [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }, { id: 5 }];

  const onGoTo = vi.fn();

  beforeEach(() => {
    onGoTo.mockClear();
  });

  it('debe renderizar todas las preguntas como botones', () => {
    const { container } = render(
      <QuestionNavigator
        questions={questions}
        currentIndex={0}
        answers={new Map()}
        marked={new Set<number>()}
        onGoTo={onGoTo}
      />
    );
    const buttons = container.querySelectorAll('button');
    expect(buttons).toHaveLength(5);
    expect(buttons[0].textContent).toBe('1');
    expect(buttons[4].textContent).toBe('5');
  });

  it('debe mostrar la pregunta actual en gris si no está respondida', () => {
    const { container } = render(
      <QuestionNavigator
        questions={questions}
        currentIndex={2}
        answers={new Map()}
        marked={new Set<number>()}
        onGoTo={onGoTo}
      />
    );
    const buttons = container.querySelectorAll('button');
    // Pregunta actual sin responder = gris plomo (muted)
    expect(buttons[2]).toHaveClass('bg-muted');
    expect(buttons[2]).toHaveClass('text-muted-foreground');
    // Tiene anillo principal para indicar que es la actual
    expect(buttons[2]).toHaveClass('ring-2');
    expect(buttons[2]).toHaveClass('ring-primary');
  });

  it('debe mostrar la pregunta actual en verde si está respondida', () => {
    const answers = new Map<number, 'a' | 'b' | 'c' | 'd' | null>([[3, 'a']]); // Pregunta 3 (índice 2) respondida
    const { container } = render(
      <QuestionNavigator
        questions={questions}
        currentIndex={2}
        answers={answers}
        marked={new Set<number>()}
        onGoTo={onGoTo}
      />
    );
    const buttons = container.querySelectorAll('button');
    expect(buttons[2]).toHaveClass('bg-green-50');
    expect(buttons[2]).toHaveClass('text-green-700');
  });

  it('debe llamar onGoTo al hacer clic en una pregunta', () => {
    const { container } = render(
      <QuestionNavigator
        questions={questions}
        currentIndex={0}
        answers={new Map()}
        marked={new Set<number>()}
        onGoTo={onGoTo}
      />
    );
    const buttons = container.querySelectorAll('button');
    fireEvent.click(buttons[3]);
    expect(onGoTo).toHaveBeenCalledWith(3);
  });

  it('debe mostrar preguntas respondidas con estilo diferente', () => {
    const answers = new Map<number, 'a' | 'b' | 'c' | 'd' | null>([
      [1, 'a'],
      [3, 'c'],
    ]);
    const { container } = render(
      <QuestionNavigator
        questions={questions}
        currentIndex={4}
        answers={answers}
        marked={new Set<number>()}
        onGoTo={onGoTo}
      />
    );
    const buttons = container.querySelectorAll('button');
    expect(buttons[0]).toHaveClass('bg-green-50');
    expect(buttons[2]).toHaveClass('bg-green-50');
  });

  it('debe mostrar preguntas marcadas con estilo diferente', () => {
    const marked = new Set([2, 4]);
    const { container } = render(
      <QuestionNavigator
        questions={questions}
        currentIndex={4}
        answers={new Map()}
        marked={marked}
        onGoTo={onGoTo}
      />
    );
    const buttons = container.querySelectorAll('button');
    expect(buttons[1]).toHaveClass('bg-amber-100');
    expect(buttons[3]).toHaveClass('bg-amber-100');
  });
});
