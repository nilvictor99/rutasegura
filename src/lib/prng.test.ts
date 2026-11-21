import { describe, it, expect } from 'vitest';
import { Mulberry32 } from './prng';

describe('Mulberry32', () => {
  it('misma semilla produce misma secuencia', () => {
    const a = new Mulberry32('semilla-test');
    const b = new Mulberry32('semilla-test');
    const valsA = [a.next(), a.next(), a.next()];
    const valsB = [b.next(), b.next(), b.next()];
    expect(valsA).toEqual(valsB);
  });

  it('diferente semilla produce diferente secuencia', () => {
    const a = new Mulberry32('a');
    const b = new Mulberry32('b');
    expect(a.next()).not.toBe(b.next());
  });

  it('los valores están en [0, 1)', () => {
    const rng = new Mulberry32('x');
    for (let i = 0; i < 1000; i++) {
      const v = rng.next();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it('nextInt está en rango', () => {
    const rng = new Mulberry32('x');
    for (let i = 0; i < 100; i++) {
      const v = rng.nextInt(10);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(10);
    }
  });
});
