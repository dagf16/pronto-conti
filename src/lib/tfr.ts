import { irpefLorda } from "./irpef";
import { euro, fallito, riuscito, type Esito } from "./money";

export interface TfrInput {
  retribuzione: number;
  anni: number;
  /** Variazione annua dell'indice ISTAT FOI, in percentuale. 1,5 significa +1,5%. */
  foiPercent: number;
}

export interface TfrAnno {
  anno: number;
  accantonamento: number;
  rivalutazioneLorda: number;
  impostaSostitutiva: number;
  fondo: number;
}

export interface TfrValore {
  retribuzione: number;
  anni: number;
  foiPercent: number;
  coefficiente: number;
  accantonamentoAnnuo: number;
  quotaLorda: number;
  contributoIvs: number;
  fondoFinale: number;
  rivalutazioneLordaTotale: number;
  impostaSostitutivaTotale: number;
  baseSeparata: number;
  redditoRiferimento: number;
  irpefRiferimento: number;
  aliquotaMedia: number;
  impostaSeparata: number;
  nettoStimato: number;
  dettaglio: TfrAnno[];
}

export const TFR_ESEMPIO: TfrInput = {
  retribuzione: 28_000,
  anni: 10,
  foiPercent: 1.5,
};

/**
 * TFR, art. 2120 del codice civile.
 * Quota annua = retribuzione / 13,5 − 0,50% della stessa retribuzione.
 * Rivalutazione sul fondo all'inizio dell'anno: 1,5% + 75% della variazione FOI.
 * Sulla rivalutazione positiva, imposta sostitutiva del 17%.
 * La tassazione separata (art. 19 TUIR) è una stima con gli scaglioni IRPEF 2026:
 * il reddito di riferimento è la base, al netto delle rivalutazioni già tassate,
 * divisa per gli anni e moltiplicata per 12. L'aliquota media si applica alla base.
 */
export function calcolaTfr(input: TfrInput): Esito<TfrValore> {
  if (!Number.isFinite(input.retribuzione) || input.retribuzione <= 0) {
    return fallito("Inserisci la retribuzione annua utile, maggiore di zero.");
  }
  if (input.retribuzione > 2_000_000) {
    return fallito("Per questa stima la retribuzione può arrivare fino a 2.000.000 €.");
  }
  if (!Number.isInteger(input.anni) || input.anni < 1 || input.anni > 45) {
    return fallito("Gli anni di servizio vanno da 1 a 45, senza decimali.");
  }
  if (!Number.isFinite(input.foiPercent) || input.foiPercent < -5 || input.foiPercent > 20) {
    return fallito("La variazione FOI di questa stima va da −5% a 20%.");
  }

  const quotaLorda = input.retribuzione / 13.5;
  const contributoIvs = input.retribuzione * 0.005;
  const accantonamentoAnnuo = euro(quotaLorda - contributoIvs);
  const coefficiente = 0.015 + 0.75 * (input.foiPercent / 100);
  let fondo = 0;
  let rivalutazioneLordaTotale = 0;
  let impostaSostitutivaTotale = 0;
  const dettaglio: TfrAnno[] = [];

  for (let anno = 1; anno <= input.anni; anno += 1) {
    const rivalutazioneLorda = euro(fondo * coefficiente);
    const impostaSostitutiva = rivalutazioneLorda > 0 ? euro(rivalutazioneLorda * 0.17) : 0;
    fondo = euro(fondo + rivalutazioneLorda - impostaSostitutiva + accantonamentoAnnuo);
    rivalutazioneLordaTotale = euro(rivalutazioneLordaTotale + rivalutazioneLorda);
    impostaSostitutivaTotale = euro(impostaSostitutivaTotale + impostaSostitutiva);
    dettaglio.push({
      anno,
      accantonamento: accantonamentoAnnuo,
      rivalutazioneLorda,
      impostaSostitutiva,
      fondo,
    });
  }

  const baseSeparata = euro(accantonamentoAnnuo * input.anni);
  const redditoRiferimento = euro((baseSeparata / input.anni) * 12);
  const irpefRiferimento = irpefLorda(redditoRiferimento);
  const aliquotaMedia = redditoRiferimento > 0 ? irpefRiferimento / redditoRiferimento : 0;
  const impostaSeparata = euro(baseSeparata * aliquotaMedia);

  return riuscito({
    retribuzione: euro(input.retribuzione),
    anni: input.anni,
    foiPercent: input.foiPercent,
    coefficiente,
    accantonamentoAnnuo,
    quotaLorda: euro(quotaLorda),
    contributoIvs: euro(contributoIvs),
    fondoFinale: fondo,
    rivalutazioneLordaTotale,
    impostaSostitutivaTotale,
    baseSeparata,
    redditoRiferimento,
    irpefRiferimento,
    aliquotaMedia,
    impostaSeparata,
    nettoStimato: euro(fondo - impostaSeparata),
    dettaglio,
  });
}
