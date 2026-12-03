import { euro, fallito, riuscito, type Esito } from "./money";

export type TipoCedolare = "libero" | "concordato" | "breve";

export interface CedolareInput {
  canone: number;
  tipo: TipoCedolare;
  /** Per le locazioni brevi: 1 primo immobile, 2 secondo, 3 più di due. */
  immobileBreve: 1 | 2 | 3;
}

export interface CedolareValore {
  canone: number;
  tipo: TipoCedolare;
  aliquota: number | null;
  imposta: number | null;
  netto: number | null;
  presunzioneImpresa: boolean;
  etichetta: string;
}

export const CEDOLARE_ESEMPIO: CedolareInput = {
  canone: 9_600,
  tipo: "libero",
  immobileBreve: 1,
};

/**
 * Cedolare secca 2026.
 * Canone libero 21%, canone concordato 10% (d.lgs. 23/2011, art. 3).
 * Locazioni brevi: 21% sul primo immobile e 26% sul secondo (d.l. 50/2017, art. 4).
 * Oltre due immobili in locazione breve, dal 2026 l'attività si presume d'impresa:
 * la cedolare non è il regime di questo calcolo.
 */
export function calcolaCedolare(input: CedolareInput): Esito<CedolareValore> {
  if (!Number.isFinite(input.canone) || input.canone < 0) {
    return fallito("Inserisci un canone annuo pari a zero o maggiore.");
  }
  if (input.canone > 5_000_000) {
    return fallito("Per questa stima il canone può arrivare fino a 5.000.000 €.");
  }

  if (input.tipo === "breve" && input.immobileBreve === 3) {
    return riuscito({
      canone: euro(input.canone),
      tipo: input.tipo,
      aliquota: null,
      imposta: null,
      netto: null,
      presunzioneImpresa: true,
      etichetta: "Oltre il secondo immobile la cedolare secca non si applica",
    });
  }

  let aliquota = 0.21;
  let etichetta = "Canone libero, aliquota ordinaria 21%";
  if (input.tipo === "concordato") {
    aliquota = 0.1;
    etichetta = "Canone concordato, aliquota ridotta 10%";
  } else if (input.tipo === "breve") {
    if (input.immobileBreve === 2) {
      aliquota = 0.26;
      etichetta = "Locazione breve, secondo immobile, aliquota 26%";
    } else {
      aliquota = 0.21;
      etichetta = "Locazione breve, primo immobile, aliquota 21%";
    }
  }

  const imposta = euro(input.canone * aliquota);
  return riuscito({
    canone: euro(input.canone),
    tipo: input.tipo,
    aliquota,
    imposta,
    netto: euro(input.canone - imposta),
    presunzioneImpresa: false,
    etichetta,
  });
}
