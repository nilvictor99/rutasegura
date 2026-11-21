import { describe, it, expect } from 'vitest';
import { shuffleSeed, pickSeed } from './shuffle';

describe('shuffleSeed', () => {
  it('misma semilla produce mismo orden', () => {
    const items = [1, 2, 3, 4, 5];
    const a = shuffleSeed(items, 's');
    const b = shuffleSeed(items, 's');
    expect(a).toEqual(b);
  });

  it('no muta el original', () => {
    const items = [1, 2, 3];
    const before = [...items];
    shuffleSeed(items, 's');
    expect(items).toEqual(before);
  });

  it('contiene los mismos elementos', () => {
    const items = ['a', 'b', 'c', 'd'];
    const result = shuffleSeed(items, 's');
    expect(result.sort()).toEqual(items.sort());
  });
});

describe('pickSeed', () => {
  it('selecciona la cantidad pedida', () => {
    const items = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const picked = pickSeed(items, 3, 's');
    expect(picked.length).toBe(3);
  });

  it('no tiene duplicados', () => {
    const items = [1, 2, 3, 4, 5];
    const picked = pickSeed(items, 5, 's');
    expect(new Set(picked).size).toBe(5);
  });
});
