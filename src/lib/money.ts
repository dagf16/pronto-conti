/** Arrotonda ai centesimi, metà lontano da zero sui positivi (half up). */
export function euro(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/** Aliquota in basis point: 1% = 100, 9,19% = 919, 0,86% = 86. */
export function applicaAliquota(imponibile: number, basisPoints: number): number {
  return (imponibile * basisPoints) / 10_000;
}

export type Esito<T> = { ok: true; valore: T } | { ok: false; errore: string };

export function fallito(errore: string): Esito<never> {
  return { ok: false, errore };
}

export function riuscito<T>(valore: T): Esito<T> {
  return { ok: true, valore };
}
