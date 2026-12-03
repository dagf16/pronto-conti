import { euro, fallito, riuscito, type Esito } from "./money";

export type Capitalizzazione = "mensile" | "trimestrale" | "semestrale" | "annuale";
export type FrequenzaVersamento = "nessuno" | "mensile" | "annuale";
export type StimaFiscale = "nessuna" | "capitali" | "titoli";

export interface InteresseInput {
  capitale: number;
  versamento: number;
  frequenza: FrequenzaVersamento;
  /** Rendimento annuo nominale in percentuale: 5 significa 5%. */
  rendimento: number;
  anni: number;
  capitalizzazione: Capitalizzazione;
  imposta: StimaFiscale;
}

export interface InteresseAnno {
  anno: number;
  versamenti: number;
  interessi: number;
  valore: number;
  versatoCumulato: number;
}

export interface InteresseValore {
  anni: InteresseAnno[];
  valoreFinale: number;
  versato: number;
  interessiLordi: number;
  aliquotaImposta: number;
  imposta: number;
  valoreNetto: number;
  rendimento: number;
  capitalizzazione: Capitalizzazione;
}

export const INTERESSE_ESEMPIO: InteresseInput = {
  capitale: 10_000,
  versamento: 200,
  frequenza: "mensile",
  rendimento: 5,
  anni: 10,
  capitalizzazione: "mensile",
  imposta: "capitali",
};

const MESI_PERIODO: Record<Capitalizzazione, number> = {
  mensile: 1,
  trimestrale: 3,
  semestrale: 6,
  annuale: 12,
};

const ALIQUOTA_IMPOSTA: Record<StimaFiscale, number> = {
  nessuna: 0,
  capitali: 0.26,
  titoli: 0.125,
};

/**
 * Interesse composto con versamenti a fine periodo.
 * Il tasso del periodo è il rendimento annuo diviso per il numero di periodi
 * (tasso nominale). Gli interessi si calcolano sul capitale già presente;
 * il versamento entra dopo e inizia a rendere dal periodo successivo.
 * L'imposta, se richiesta, è una stima sul guadagno finale: 26% o 12,5%.
 */
export function calcolaInteresse(input: InteresseInput): Esito<InteresseValore> {
  if (!Number.isFinite(input.capitale) || input.capitale < 0) {
    return fallito("Il capitale iniziale non può essere negativo.");
  }
  if (!Number.isFinite(input.versamento) || input.versamento < 0) {
    return fallito("Il versamento non può essere negativo.");
  }
  if (input.capitale === 0 && (input.frequenza === "nessuno" || input.versamento === 0)) {
    return fallito("Inserisci un capitale iniziale oppure un versamento.");
  }
  if (!Number.isFinite(input.rendimento) || input.rendimento < 0 || input.rendimento > 30) {
    return fallito("Il rendimento annuo va da 0% a 30%.");
  }
  if (!Number.isInteger(input.anni) || input.anni < 1 || input.anni > 40) {
    return fallito("La durata va da 1 a 40 anni interi.");
  }

  const mesiPeriodo = MESI_PERIODO[input.capitalizzazione];
  const periodiAnno = 12 / mesiPeriodo;
  const tassoPeriodo = input.rendimento / 100 / periodiAnno;
  let saldo = euro(input.capitale);
  let versato = euro(input.capitale);
  const anni: InteresseAnno[] = [];

  for (let anno = 1; anno <= input.anni; anno += 1) {
    let interessiAnno = 0;
    let versamentiAnno = 0;
    for (let passo = 0; passo < periodiAnno; passo += 1) {
      const interessi = euro(saldo * tassoPeriodo);
      saldo = euro(saldo + interessi);
      interessiAnno = euro(interessiAnno + interessi);
      let versamentoPasso = 0;
      if (input.frequenza === "mensile") versamentoPasso = euro(input.versamento * mesiPeriodo);
      if (input.frequenza === "annuale" && passo === periodiAnno - 1) versamentoPasso = euro(input.versamento);
      saldo = euro(saldo + versamentoPasso);
      versamentiAnno = euro(versamentiAnno + versamentoPasso);
      versato = euro(versato + versamentoPasso);
    }
    anni.push({
      anno,
      versamenti: versamentiAnno,
      interessi: interessiAnno,
      valore: saldo,
      versatoCumulato: versato,
    });
  }

  const interessiLordi = euro(saldo - versato);
  const aliquotaImposta = ALIQUOTA_IMPOSTA[input.imposta];
  const imposta = interessiLordi > 0 ? euro(interessiLordi * aliquotaImposta) : 0;

  return riuscito({
    anni,
    valoreFinale: saldo,
    versato,
    interessiLordi,
    aliquotaImposta,
    imposta,
    valoreNetto: euro(saldo - imposta),
    rendimento: input.rendimento,
    capitalizzazione: input.capitalizzazione,
  });
}

/** Grafico a linea della crescita. Accetta solo numeri, niente testo dell'utente. */
export function graficoCrescita(valori: readonly number[]): string {
  const width = 640;
  const height = 240;
  const pad = { t: 18, r: 16, b: 32, l: 58 };
  const innerW = width - pad.l - pad.r;
  const innerH = height - pad.t - pad.b;
  const serie = valori.length > 0 ? valori : [0];
  const max = Math.max(...serie, 1);
  const min = 0;
  const punto = (valore: number, indice: number): [number, number] => {
    const x = pad.l + (serie.length === 1 ? innerW / 2 : (indice / (serie.length - 1)) * innerW);
    const y = pad.t + innerH - ((valore - min) / (max - min)) * innerH;
    return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
  };
  const punti = serie.map((valore, indice) => punto(valore, indice));
  const linea = punti.map(([x, y]) => `${x},${y}`).join(" ");
  const area = `${pad.l},${pad.t + innerH} ${linea} ${pad.l + innerW},${pad.t + innerH}`;
  const griglia = [0, 0.5, 1].map((frazione) => {
    const y = pad.t + innerH - frazione * innerH;
    const etichetta = formattaAsse(max * frazione);
    return `<line x1="${pad.l}" y1="${y}" x2="${width - pad.r}" y2="${y}" stroke="currentColor" stroke-opacity="0.15" />
      <text x="${pad.l - 8}" y="${y + 4}" text-anchor="end" fill="currentColor" font-size="12">${etichetta}</text>`;
  });
  const cerchi = punti
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="#b4531e" />`)
    .join("");
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Crescita del capitale anno per anno">
    <title>Crescita del capitale anno per anno</title>
    ${griglia.join("")}
    <polygon points="${area}" fill="#b4531e" fill-opacity="0.16" />
    <polyline points="${linea}" fill="none" stroke="#b4531e" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />
    ${cerchi}
  </svg>`;
}

function formattaAsse(valore: number): string {
  if (valore >= 1_000_000) return `${(valore / 1_000_000).toFixed(1).replace(".", ",")} mln`;
  if (valore >= 10_000) return `${Math.round(valore / 1000)} mila`;
  return Math.round(valore).toLocaleString("it-IT");
}
