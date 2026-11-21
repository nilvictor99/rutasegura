import { Mulberry32 } from './prng';

/**
 * Fisher-Yates barajado determinista con semilla.
 * No muta el array original.
 */
export function shuffleSeed<T>(items: T[], seed: string | number): T[] {
  const result = [...items];
  const rng = new Mulberry32(seed);
  for (let i = result.length - 1; i > 0; i--) {
    const j = rng.nextInt(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function pickSeed<T>(items: T[], count: number, seed: string | number): T[] {
  const shuffled = shuffleSeed(items, seed);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}
