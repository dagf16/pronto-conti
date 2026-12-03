import { euro } from "./money";
import { impostaProgressiva, type Scaglione } from "./progressive";

export interface RegioneIrpef {
  id: string;
  nome: string;
  scaglioni: readonly Scaglione[];
  /** Se il reddito non supera questa soglia, l'addizionale è zero. */
  esenteFinoA?: number;
  /** Sotto questa soglia l'aliquota si applica all'intero reddito, non per scaglioni. */
  aliquotaIntera?: { finoA: number; bp: number };
  /** Detrazione fissa se il reddito è dentro l'intervallo. */
  detrazione?: { oltre: number; finoA: number; importo: number };
  /** Detrazione fissa se il reddito non supera la soglia (può azzerare l'imposta). */
  detrazioneFinoA?: { finoA: number; importo: number };
  nota: string;
}

/**
 * Addizionali regionali IRPEF per l'anno d'imposta 2026.
 * Aliquote per scaglione pubblicate dal Dipartimento delle Finanze.
 * Le detrazioni per figli e disabilità non sono applicate.
 * Trento e Bolzano deliberano al posto della Regione Trentino-Alto Adige.
 */
export const REGIONI_IRPEF: readonly RegioneIrpef[] = [
  {
    id: "abruzzo",
    nome: "Abruzzo",
    scaglioni: [
      { finoA: 28_000, bp: 167 },
      { finoA: 50_000, bp: 287 },
      { finoA: null, bp: 333 },
    ],
    nota: "Scaglioni: 1,67% fino a 28.000 €, 2,87% fino a 50.000 €, poi 3,33%.",
  },
  {
    id: "basilicata",
    nome: "Basilicata",
    scaglioni: [{ finoA: null, bp: 123 }],
    nota: "Aliquota unica 1,23%.",
  },
  {
    id: "calabria",
    nome: "Calabria",
    scaglioni: [{ finoA: null, bp: 173 }],
    nota: "Aliquota unica 1,73%.",
  },
  {
    id: "campania",
    nome: "Campania",
    scaglioni: [
      { finoA: 15_000, bp: 173 },
      { finoA: 28_000, bp: 296 },
      { finoA: 50_000, bp: 320 },
      { finoA: null, bp: 333 },
    ],
    nota: "Scaglioni: 1,73% fino a 15.000 €, 2,96% fino a 28.000 €, 3,20% fino a 50.000 €, poi 3,33%.",
  },
  {
    id: "emilia-romagna",
    nome: "Emilia-Romagna",
    scaglioni: [
      { finoA: 15_000, bp: 133 },
      { finoA: 28_000, bp: 193 },
      { finoA: 50_000, bp: 278 },
      { finoA: null, bp: 333 },
    ],
    nota: "Scaglioni: 1,33% fino a 15.000 €, 1,93% fino a 28.000 €, 2,78% fino a 50.000 €, poi 3,33%.",
  },
  {
    id: "friuli-venezia-giulia",
    nome: "Friuli Venezia Giulia",
    scaglioni: [{ finoA: null, bp: 123 }],
    aliquotaIntera: { finoA: 15_000, bp: 70 },
    nota: "Fino a 15.000 € l'aliquota è 0,70% sull'intero reddito. Oltre, 1,23% sull'intero reddito.",
  },
  {
    id: "lazio",
    nome: "Lazio",
    scaglioni: [
      { finoA: 15_000, bp: 173 },
      { finoA: null, bp: 333 },
    ],
    aliquotaIntera: { finoA: 28_000, bp: 173 },
    detrazione: { oltre: 28_000, finoA: 30_000, importo: 60 },
    nota: "Fino a 28.000 € l'aliquota è 1,73% sull'intero reddito. Tra 28.000 e 30.000 € c'è una detrazione di 60 €.",
  },
  {
    id: "liguria",
    nome: "Liguria",
    scaglioni: [
      { finoA: 28_000, bp: 123 },
      { finoA: 50_000, bp: 318 },
      { finoA: null, bp: 323 },
    ],
    nota: "Scaglioni: 1,23% fino a 28.000 €, 3,18% fino a 50.000 €, poi 3,23%.",
  },
  {
    id: "lombardia",
    nome: "Lombardia",
    scaglioni: [
      { finoA: 15_000, bp: 123 },
      { finoA: 28_000, bp: 158 },
      { finoA: 50_000, bp: 172 },
      { finoA: null, bp: 173 },
    ],
    nota: "Scaglioni: 1,23% fino a 15.000 €, 1,58% fino a 28.000 €, 1,72% fino a 50.000 €, poi 1,73%.",
  },
  {
    id: "marche",
    nome: "Marche",
    scaglioni: [
      { finoA: 15_000, bp: 123 },
      { finoA: 28_000, bp: 153 },
      { finoA: 50_000, bp: 170 },
      { finoA: null, bp: 173 },
    ],
    nota: "Scaglioni: 1,23% fino a 15.000 €, 1,53% fino a 28.000 €, 1,70% fino a 50.000 €, poi 1,73%. La misura per figli con disabilità non è inclusa.",
  },
  {
    id: "molise",
    nome: "Molise",
    scaglioni: [
      { finoA: 15_000, bp: 203 },
      { finoA: 28_000, bp: 223 },
      { finoA: null, bp: 363 },
    ],
    nota: "Scaglioni: 2,03% fino a 15.000 €, 2,23% fino a 28.000 €, poi 3,63%.",
  },
  {
    id: "piemonte",
    nome: "Piemonte",
    scaglioni: [
      { finoA: 15_000, bp: 162 },
      { finoA: 28_000, bp: 268 },
      { finoA: 50_000, bp: 331 },
      { finoA: null, bp: 333 },
    ],
    nota: "Scaglioni: 1,62% fino a 15.000 €, 2,68% fino a 28.000 €, 3,31% fino a 50.000 €, poi 3,33%.",
  },
  {
    id: "bolzano",
    nome: "Provincia autonoma di Bolzano",
    scaglioni: [
      { finoA: 50_000, bp: 123 },
      { finoA: null, bp: 173 },
    ],
    detrazioneFinoA: { finoA: 90_000, importo: 430.5 },
    nota: "Scaglioni 1,23% fino a 50.000 € e 1,73% oltre, con detrazione di 430,50 € fino a 90.000 €. Sopra 50.000 € c'è un'ulteriore detrazione fino a 125 € che non è scalata in automatico. Le detrazioni per figli non sono incluse.",
  },
  {
    id: "trento",
    nome: "Provincia autonoma di Trento",
    scaglioni: [
      { finoA: 50_000, bp: 123 },
      { finoA: null, bp: 173 },
    ],
    esenteFinoA: 30_000,
    nota: "Nessuna addizionale fino a 30.000 €. Oltre: 1,23% fino a 50.000 € e 1,73% sulla parte eccedente.",
  },
  {
    id: "puglia",
    nome: "Puglia",
    scaglioni: [
      { finoA: 15_000, bp: 133 },
      { finoA: 28_000, bp: 213 },
      { finoA: 50_000, bp: 323 },
      { finoA: null, bp: 333 },
    ],
    nota: "Scaglioni: 1,33% fino a 15.000 €, 2,13% fino a 28.000 €, 3,23% fino a 50.000 €, poi 3,33%.",
  },
  {
    id: "sardegna",
    nome: "Sardegna",
    scaglioni: [{ finoA: null, bp: 123 }],
    nota: "Aliquota unica 1,23%.",
  },
  {
    id: "sicilia",
    nome: "Sicilia",
    scaglioni: [{ finoA: null, bp: 123 }],
    nota: "Aliquota unica 1,23%.",
  },
  {
    id: "toscana",
    nome: "Toscana",
    scaglioni: [
      { finoA: 15_000, bp: 142 },
      { finoA: 28_000, bp: 143 },
      { finoA: 50_000, bp: 332 },
      { finoA: null, bp: 333 },
    ],
    nota: "Scaglioni: 1,42% fino a 15.000 €, 1,43% fino a 28.000 €, 3,32% fino a 50.000 €, poi 3,33%.",
  },
  {
    id: "umbria",
    nome: "Umbria",
    scaglioni: [
      { finoA: 15_000, bp: 173 },
      { finoA: 28_000, bp: 302 },
      { finoA: 50_000, bp: 312 },
      { finoA: null, bp: 333 },
    ],
    aliquotaIntera: { finoA: 28_000, bp: 123 },
    detrazione: { oltre: 28_000, finoA: 50_000, importo: 150 },
    nota: "Fino a 28.000 € l'aliquota è 1,23% sull'intero reddito. Tra 28.000 e 50.000 €, sugli scaglioni, c'è una detrazione di 150 €.",
  },
  {
    id: "valle-d-aosta",
    nome: "Valle d'Aosta",
    scaglioni: [{ finoA: null, bp: 123 }],
    esenteFinoA: 15_000,
    nota: "Nessuna addizionale fino a 15.000 €. Oltre, aliquota 1,23% sull'intero reddito.",
  },
  {
    id: "veneto",
    nome: "Veneto",
    scaglioni: [{ finoA: null, bp: 123 }],
    nota: "Aliquota unica 1,23%.",
  },
];

export function trovaRegione(id: string): RegioneIrpef | undefined {
  return REGIONI_IRPEF.find((regione) => regione.id === id);
}

/** Addizionale regionale sul reddito complessivo. Non applica la regola «solo se c'è IRPEF». */
export function addizionaleRegionale(reddito: number, regioneId: string): number {
  const regione = trovaRegione(regioneId);
  if (!regione || reddito <= 0) return 0;
  if (regione.esenteFinoA != null && reddito <= regione.esenteFinoA) return 0;

  let imposta = 0;
  if (regione.aliquotaIntera && reddito <= regione.aliquotaIntera.finoA) {
    imposta = (reddito * regione.aliquotaIntera.bp) / 10_000;
  } else if (regione.aliquotaIntera && regione.scaglioni.length === 1 && regione.scaglioni[0]?.finoA == null) {
    imposta = (reddito * (regione.scaglioni[0]?.bp ?? 0)) / 10_000;
  } else {
    imposta = impostaProgressiva(reddito, regione.scaglioni);
  }

  if (regione.detrazione && reddito > regione.detrazione.oltre && reddito <= regione.detrazione.finoA) {
    imposta -= regione.detrazione.importo;
  }
  if (regione.detrazioneFinoA && reddito <= regione.detrazioneFinoA.finoA) {
    imposta -= regione.detrazioneFinoA.importo;
  }
  return euro(Math.max(0, imposta));
}

/**
 * Addizionale comunale. Se il reddito supera la soglia di esenzione,
 * l'aliquota si applica all'intero imponibile.
 */
export function addizionaleComunale(
  reddito: number,
  aliquotaPercent: number,
  sogliaEsenzione: number,
): number {
  if (reddito <= 0 || aliquotaPercent <= 0 || reddito <= sogliaEsenzione) return 0;
  return euro((reddito * aliquotaPercent) / 100);
}
