import { euro } from "./money";
import { impostaProgressiva, type Scaglione } from "./progressive";

/**
 * IRPEF 2026, art. 11, comma 1, TUIR, come modificato dall'art. 1, comma 3,
 * della legge 30 dicembre 2025, n. 199.
 * Fino a 28.000 €: 23%. Oltre 28.000 e fino a 50.000: 33%. Oltre 50.000: 43%.
 */
export const SCAGLIONI_IRPEF_2026: readonly Scaglione[] = [
  { finoA: 28_000, bp: 2_300 },
  { finoA: 50_000, bp: 3_300 },
  { finoA: null, bp: 4_300 },
];

/** IRPEF lorda sui tre scaglioni 2026. A 50.000 € di imponibile è 13.700 €. */
export function irpefLorda(imponibile: number): number {
  return euro(impostaProgressiva(imponibile, SCAGLIONI_IRPEF_2026));
}

/**
 * Detrazione per redditi di lavoro dipendente, art. 13, comma 1, TUIR.
 * Comprende l'aumento di 65 € tra 25.000 e 35.000 €.
 * Il minimo di 690 € (1.380 € se il rapporto è a tempo determinato) conta
 * quando la detrazione è riproporzionata su un periodo inferiore all'anno:
 * su un anno intero la misura sotto i 15.000 € è già 1.955 €.
 */
export function detrazioneArt13(redditoComplessivo: number): number {
  if (redditoComplessivo <= 0) return 0;
  let detrazione = 0;
  if (redditoComplessivo <= 15_000) {
    detrazione = 1_955;
  } else if (redditoComplessivo <= 28_000) {
    detrazione = 1_910 + (1_190 * (28_000 - redditoComplessivo)) / 13_000;
  } else if (redditoComplessivo <= 50_000) {
    detrazione = (1_910 * (50_000 - redditoComplessivo)) / 22_000;
  }
  if (redditoComplessivo > 25_000 && redditoComplessivo <= 35_000) {
    detrazione += 65;
  }
  return euro(detrazione);
}

/**
 * Somma non imponibile del cuneo strutturale, legge 30 dicembre 2024, n. 207,
 * art. 1, comma 4. Spetta se il reddito complessivo non supera 20.000 €.
 * La percentuale si applica al reddito di lavoro dipendente.
 */
export function sommaCuneo(redditoComplessivo: number, redditoLavoro: number): number {
  if (redditoComplessivo > 20_000 || redditoLavoro <= 0) return 0;
  let bp = 480;
  if (redditoLavoro <= 8_500) bp = 710;
  else if (redditoLavoro <= 15_000) bp = 530;
  return euro((redditoLavoro * bp) / 10_000);
}

/**
 * Ulteriore detrazione del cuneo, L. 207/2024, art. 1, comma 6.
 * 1.000 € oltre 20.000 e fino a 32.000 €, poi in discesa fino a zero a 40.000 €.
 */
export function detrazioneCuneo(redditoComplessivo: number): number {
  if (redditoComplessivo <= 20_000 || redditoComplessivo > 40_000) return 0;
  if (redditoComplessivo <= 32_000) return 1_000;
  return euro((1_000 * (40_000 - redditoComplessivo)) / 8_000);
}

/**
 * Trattamento integrativo, art. 1 del decreto-legge 5 febbraio 2020, n. 3.
 * Fino a 15.000 €: 1.200 € se l'imposta lorda supera la detrazione art. 13 diminuita di 75 €.
 * Tra 15.000 e 28.000 €: solo l'eventuale incapienza, nel tetto di 1.200 €.
 * Qui l'incapienza considera la sola detrazione da lavoro dipendente.
 */
export function trattamentoIntegrativo(
  redditoComplessivo: number,
  irpef: number,
  detrazioneLavoro: number,
): number {
  if (redditoComplessivo <= 0 || redditoComplessivo > 28_000) return 0;
  if (redditoComplessivo <= 15_000) {
    return irpef > detrazioneLavoro - 75 ? 1_200 : 0;
  }
  const incapienza = detrazioneLavoro - irpef;
  if (incapienza <= 0) return 0;
  return euro(Math.min(1_200, incapienza));
}

export const SOGLIA_AGGIUNTIVO_INPS_2026 = 56_224;
export const MASSIMALE_INPS_2026 = 122_295;

export type AliquotaInps = "ordinaria" | "maggiorata";

const ALIQUOTA_INPS_BP: Record<AliquotaInps, number> = {
  ordinaria: 919,
  maggiorata: 949,
};

export interface ContributiInps {
  base: number;
  ordinario: number;
  aggiuntivo: number;
  totale: number;
}

/**
 * Quota INPS a carico del lavoratore nel 2026.
 * 9,19% ordinaria oppure 9,49% con la maggiorazione di 0,30 punti.
 * Più 1% sulla parte di base che supera 56.224 € (art. 3-ter, D.L. 384/1992).
 * Il massimale di 122.295 € vale per chi è nel sistema contributivo
 * (circolare INPS n. 6 del 30 gennaio 2026).
 */
export function contributiInps(
  ral: number,
  aliquota: AliquotaInps,
  applicaMassimale: boolean,
): ContributiInps {
  const base = applicaMassimale ? Math.min(Math.max(ral, 0), MASSIMALE_INPS_2026) : Math.max(ral, 0);
  const ordinario = (base * ALIQUOTA_INPS_BP[aliquota]) / 10_000;
  const aggiuntivo = (Math.max(0, base - SOGLIA_AGGIUNTIVO_INPS_2026) * 100) / 10_000;
  return {
    base: euro(base),
    ordinario: euro(ordinario),
    aggiuntivo: euro(aggiuntivo),
    totale: euro(ordinario + aggiuntivo),
  };
}
