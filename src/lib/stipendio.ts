import { addizionaleComunale, addizionaleRegionale, trovaRegione } from "./addizionali";
import {
  contributiInps,
  detrazioneArt13,
  detrazioneCuneo,
  irpefLorda,
  sommaCuneo,
  trattamentoIntegrativo,
  type AliquotaInps,
} from "./irpef";
import { euro, fallito, riuscito, type Esito } from "./money";

export interface StipendioInput {
  ral: number;
  mensilita: 12 | 13 | 14;
  aliquota: AliquotaInps;
  applicaMassimale: boolean;
  regioneId: string;
  /** Aliquota comunale in percentuale: 0,8 significa 0,8%. */
  aliquotaComunale: number;
  sogliaEsenzioneComunale: number;
}

export interface StipendioValore {
  ral: number;
  mensilita: 12 | 13 | 14;
  inpsBase: number;
  inpsOrdinario: number;
  inpsAggiuntivo: number;
  inpsTotale: number;
  reddito: number;
  irpefLorda: number;
  detrazioneArt13: number;
  detrazioneCuneo: number;
  irpefNetta: number;
  addizionaleRegionale: number;
  addizionaleComunale: number;
  trattamentoIntegrativo: number;
  sommaCuneo: number;
  nettoAnnuo: number;
  nettoMensile: number;
  lordoMensile: number;
  regioneNome: string;
  regioneNota: string;
  pressione: number;
}

export const STIPENDIO_ESEMPIO: StipendioInput = {
  ral: 30_000,
  mensilita: 13,
  aliquota: "ordinaria",
  applicaMassimale: true,
  regioneId: "lombardia",
  aliquotaComunale: 0.8,
  sogliaEsenzioneComunale: 0,
};

/**
 * Stima del netto annuo.
 * Ipotesi: il reddito complessivo coincide con il reddito di lavoro dipendente,
 * cioè la RAL meno i contributi a carico del lavoratore. Niente altri redditi,
 * oneri deducibili o familiari a carico.
 * Le addizionali si azzerano se l'IRPEF netta è zero (d.lgs. 446/1997, art. 50).
 */
export function calcolaStipendio(input: StipendioInput): Esito<StipendioValore> {
  if (!Number.isFinite(input.ral) || input.ral <= 0) {
    return fallito("Inserisci una RAL maggiore di zero.");
  }
  if (input.ral > 2_000_000) {
    return fallito("Per questa stima la RAL può arrivare fino a 2.000.000 €.");
  }
  if (input.mensilita !== 12 && input.mensilita !== 13 && input.mensilita !== 14) {
    return fallito("Le mensilità possono essere 12, 13 o 14.");
  }
  const regione = trovaRegione(input.regioneId);
  if (!regione) return fallito("Scegli una regione o una provincia autonoma.");
  if (!Number.isFinite(input.aliquotaComunale) || input.aliquotaComunale < 0 || input.aliquotaComunale > 1.4) {
    return fallito("L'aliquota comunale va da 0% a 1,4%.");
  }
  if (!Number.isFinite(input.sogliaEsenzioneComunale) || input.sogliaEsenzioneComunale < 0) {
    return fallito("La soglia di esenzione comunale non può essere negativa.");
  }

  const inps = contributiInps(input.ral, input.aliquota, input.applicaMassimale);
  const reddito = euro(input.ral - inps.totale);
  const lorda = irpefLorda(reddito);
  const detrazioneLavoro = detrazioneArt13(reddito);
  const cuneoDetrazionePiena = detrazioneCuneo(reddito);
  const usoArt13 = Math.min(lorda, detrazioneLavoro);
  const impostaDopoArt13 = euro(lorda - usoArt13);
  const usoCuneo = Math.min(impostaDopoArt13, cuneoDetrazionePiena);
  const irpefNetta = euro(impostaDopoArt13 - usoCuneo);
  const regionale = irpefNetta > 0 ? addizionaleRegionale(reddito, input.regioneId) : 0;
  const comunale =
    irpefNetta > 0
      ? addizionaleComunale(reddito, input.aliquotaComunale, input.sogliaEsenzioneComunale)
      : 0;
  const integrativo = trattamentoIntegrativo(reddito, lorda, detrazioneLavoro);
  const somma = sommaCuneo(reddito, reddito);
  const nettoAnnuo = euro(input.ral - inps.totale - irpefNetta - regionale - comunale + integrativo + somma);
  const trattenuteNette = euro(input.ral - nettoAnnuo);

  return riuscito({
    ral: euro(input.ral),
    mensilita: input.mensilita,
    inpsBase: inps.base,
    inpsOrdinario: inps.ordinario,
    inpsAggiuntivo: inps.aggiuntivo,
    inpsTotale: inps.totale,
    reddito,
    irpefLorda: lorda,
    detrazioneArt13: detrazioneLavoro,
    detrazioneCuneo: usoCuneo,
    irpefNetta,
    addizionaleRegionale: regionale,
    addizionaleComunale: comunale,
    trattamentoIntegrativo: integrativo,
    sommaCuneo: somma,
    nettoAnnuo,
    nettoMensile: euro(nettoAnnuo / input.mensilita),
    lordoMensile: euro(input.ral / input.mensilita),
    regioneNome: regione.nome,
    regioneNota: regione.nota,
    pressione: input.ral > 0 ? trattenuteNette / input.ral : 0,
  });
}
