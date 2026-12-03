import { fallito, riuscito, type Esito } from "./money";

export interface MutuoInput {
  capitale: number;
  /** TAN in percentuale: 3 significa 3%. La rata usa il tasso mensile TAN/12. */
  tanPercent: number;
  anni: number;
}

export interface RataMese {
  numero: number;
  anno: number;
  interessi: number;
  capitale: number;
  rata: number;
  residuo: number;
}

export interface RataAnno {
  anno: number;
  interessi: number;
  capitale: number;
  pagato: number;
  residuo: number;
  mesi: RataMese[];
}

export interface MutuoValore {
  capitale: number;
  tanPercent: number;
  anni: number;
  numeroRate: number;
  rata: number;
  interessiTotali: number;
  costoTotale: number;
  tassoMensile: number;
  anniPiano: RataAnno[];
}

export const MUTUO_ESEMPIO: MutuoInput = {
  capitale: 150_000,
  tanPercent: 3,
  anni: 25,
};

function centesimi(euro: number): number {
  return Math.round(euro * 100);
}

function daCentesimi(centesimiImporto: number): number {
  return centesimiImporto / 100;
}

/**
 * Ammortamento alla francese: rata costante, interessi sulla quota ancora dovuta.
 * Il tasso del mese è il TAN diviso 12. L'ultima rata chiude il debito al centesimo.
 */
export function calcolaMutuo(input: MutuoInput): Esito<MutuoValore> {
  if (!Number.isFinite(input.capitale) || input.capitale <= 0) {
    return fallito("Inserisci un importo del mutuo maggiore di zero.");
  }
  if (input.capitale > 10_000_000) {
    return fallito("Per questa stima il mutuo può arrivare fino a 10.000.000 €.");
  }
  if (!Number.isInteger(input.anni) || input.anni < 1 || input.anni > 40) {
    return fallito("La durata va da 1 a 40 anni interi.");
  }
  if (!Number.isFinite(input.tanPercent) || input.tanPercent < 0 || input.tanPercent > 20) {
    return fallito("Il TAN va da 0% a 20%.");
  }

  const numeroRate = input.anni * 12;
  const tassoMensile = input.tanPercent / 100 / 12;
  const rataTeorica =
    tassoMensile === 0
      ? input.capitale / numeroRate
      : (input.capitale * tassoMensile) / (1 - Math.pow(1 + tassoMensile, -numeroRate));
  const rataCents = centesimi(rataTeorica);
  let residuo = centesimi(input.capitale);
  const mesi: RataMese[] = [];

  for (let numero = 1; numero <= numeroRate; numero += 1) {
    const interessi = tassoMensile === 0 ? 0 : Math.round(residuo * tassoMensile);
    let quotaCapitale = rataCents - interessi;
    let rata = rataCents;
    if (numero === numeroRate || quotaCapitale >= residuo) {
      quotaCapitale = residuo;
      rata = interessi + quotaCapitale;
    }
    if (quotaCapitale < 0) quotaCapitale = 0;
    residuo -= quotaCapitale;
    mesi.push({
      numero,
      anno: Math.ceil(numero / 12),
      interessi: daCentesimi(interessi),
      capitale: daCentesimi(quotaCapitale),
      rata: daCentesimi(rata),
      residuo: daCentesimi(Math.max(residuo, 0)),
    });
  }

  const anniPiano: RataAnno[] = [];
  for (let anno = 1; anno <= input.anni; anno += 1) {
    const delAnno = mesi.filter((mese) => mese.anno === anno);
    const interessi = daCentesimi(delAnno.reduce((sum, mese) => sum + centesimi(mese.interessi), 0));
    const capitale = daCentesimi(delAnno.reduce((sum, mese) => sum + centesimi(mese.capitale), 0));
    const pagato = daCentesimi(delAnno.reduce((sum, mese) => sum + centesimi(mese.rata), 0));
    anniPiano.push({
      anno,
      interessi,
      capitale,
      pagato,
      residuo: delAnno[delAnno.length - 1]?.residuo ?? 0,
      mesi: delAnno,
    });
  }

  const interessiTotali = daCentesimi(mesi.reduce((sum, mese) => sum + centesimi(mese.interessi), 0));
  const costoTotale = daCentesimi(mesi.reduce((sum, mese) => sum + centesimi(mese.rata), 0));

  return riuscito({
    capitale: daCentesimi(centesimi(input.capitale)),
    tanPercent: input.tanPercent,
    anni: input.anni,
    numeroRate,
    rata: daCentesimi(rataCents),
    interessiTotali,
    costoTotale,
    tassoMensile,
    anniPiano,
  });
}
