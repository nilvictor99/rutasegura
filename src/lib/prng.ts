/**
 * Generador pseudoaleatorio Mulberry32.
 * Determinista: misma semilla -> misma secuencia.
 */
export class Mulberry32 {
  private state: number;

  constructor(seed: string | number) {
    this.state = typeof seed === 'string' ? hashString(seed) : seed >>> 0;
  }

  nextUInt32(): number {
    let s = this.state | 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t = (t + Math.imul(t ^ (t >>> 7), t | 61)) | 0;
    this.state = ((t ^ (t >>> 14)) | 0) >>> 0;
    return this.state;
  }

  next(): number {
    return (this.nextUInt32() + 0.5) / 4294967296;
  }

  nextInt(max: number): number {
    return Math.floor(this.next() * max);
  }
}

function hashString(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}
