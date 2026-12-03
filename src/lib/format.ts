function gruppoMigliaia(intero: string): string {
  return intero.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/** Formatta un numero all'italiana, con il punto delle migliaia e la virgola decimale. */
export function formatNumber(value: number, digits = 2): string {
  const negative = value < 0;
  const fixed = Math.abs(value).toFixed(digits);
  const [intero, decimali] = fixed.split(".");
  const corpo = decimali == null || digits === 0 ? gruppoMigliaia(intero ?? "0") : `${gruppoMigliaia(intero ?? "0")},${decimali}`;
  return `${negative ? "−" : ""}${corpo}`;
}

/** Es. 1234.56 → «1.234,56 €». */
export function formatEuro(value: number): string {
  return `${formatNumber(value, 2)} €`;
}

export function formatPercent(value: number, digits = 2): string {
  return `${formatNumber(value, digits)}%`;
}

/**
 * Accetta l'italiano (`1.234,56` e `30.000`) e il punto decimale (`1234.56`).
 * Restituisce null se il testo non è un numero.
 */
export function parseItalianNumber(raw: string): number | null {
  let text = raw.trim().replace(/\s/g, "").replace(/€/g, "").replace(/%/g, "");
  if (!text) return null;
  if (text.includes(",") && text.includes(".")) {
    text = text.replace(/\./g, "").replace(",", ".");
  } else if (text.includes(",")) {
    text = text.replace(",", ".");
  } else if (/^\d{1,3}(\.\d{3})+$/.test(text)) {
    text = text.replace(/\./g, "");
  }
  const value = Number(text);
  return Number.isFinite(value) ? value : null;
}
