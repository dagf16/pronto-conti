export interface Scaglione {
  /** Limite superiore incluso. Null = senza tetto. */
  finoA: number | null;
  /** Aliquota in basis point (1% = 100). */
  bp: number;
}

/** Imposta progressiva: ogni aliquota vale solo sulla fetta del proprio scaglione. */
export function impostaProgressiva(imponibile: number, scaglioni: readonly Scaglione[]): number {
  if (imponibile <= 0) return 0;
  let imposta = 0;
  let sogliaPrecedente = 0;
  for (const scaglione of scaglioni) {
    const tetto = scaglione.finoA ?? Number.POSITIVE_INFINITY;
    const fetta = Math.min(imponibile, tetto) - sogliaPrecedente;
    if (fetta > 0) imposta += (fetta * scaglione.bp) / 10_000;
    if (imponibile <= tetto) break;
    sogliaPrecedente = tetto;
  }
  return imposta;
}
