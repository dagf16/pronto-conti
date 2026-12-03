import { describe, expect, it } from "vitest";
import {
  contributiInps,
  detrazioneArt13,
  detrazioneCuneo,
  irpefLorda,
  sommaCuneo,
  trattamentoIntegrativo,
} from "../src/lib/irpef";
import { calcolaStipendio, STIPENDIO_ESEMPIO } from "../src/lib/stipendio";

describe("IRPEF 2026", () => {
  it("a 50.000 € di imponibile l'imposta lorda è 13.700 €", () => {
    expect(irpefLorda(50_000)).toBe(13_700);
  });

  it("applica 23%, 33% e 43% solo sulla fetta dello scaglione", () => {
    expect(irpefLorda(0)).toBe(0);
    expect(irpefLorda(28_000)).toBe(6_440);
    expect(irpefLorda(10_000)).toBe(2_300);
    expect(irpefLorda(60_000)).toBe(18_000);
    expect(irpefLorda(100_000)).toBe(35_200);
  });
});

describe("detrazione art. 13", () => {
  it("vale 1.955 € fino a 15.000 € e si azzera oltre 50.000 €", () => {
    expect(detrazioneArt13(15_000)).toBe(1_955);
    expect(detrazioneArt13(10_000)).toBe(1_955);
    expect(detrazioneArt13(28_000)).toBe(1_975);
    expect(detrazioneArt13(50_000)).toBe(0);
    expect(detrazioneArt13(50_000.01)).toBe(0);
  });

  it("aggiunge 65 € oltre 25.000 € e fino a 35.000 €", () => {
    expect(detrazioneArt13(25_000)).toBe(2_184.62);
    expect(detrazioneArt13(25_000.01)).toBe(2_249.61);
    expect(detrazioneArt13(35_000)).toBe(1_367.27);
    expect(detrazioneArt13(35_000.01)).toBeCloseTo(1_302.26, 1);
  });

  it("a 20.000 € usa la formula tra 15.000 e 28.000", () => {
    expect(detrazioneArt13(20_000)).toBe(2_642.31);
  });
});

describe("cuneo strutturale", () => {
  it("applica 7,1%, 5,3% e 4,8% fino a 20.000 € di reddito", () => {
    expect(sommaCuneo(8_500, 8_500)).toBe(603.5);
    expect(sommaCuneo(13_621.5, 13_621.5)).toBe(721.94);
    expect(sommaCuneo(15_000, 15_000)).toBe(795);
    expect(sommaCuneo(20_000, 20_000)).toBe(960);
    expect(sommaCuneo(20_000.01, 20_000.01)).toBe(0);
  });

  it("oltre 20.000 € dà 1.000 € fino a 32.000 € e poi scende fino a 40.000 €", () => {
    expect(detrazioneCuneo(20_000)).toBe(0);
    expect(detrazioneCuneo(32_000)).toBe(1_000);
    expect(detrazioneCuneo(36_000)).toBe(500);
    expect(detrazioneCuneo(40_000)).toBe(0);
    expect(detrazioneCuneo(40_000.01)).toBe(0);
  });
});

describe("trattamento integrativo", () => {
  it("a 15.000 € spetta per intero se l'imposta supera la detrazione meno 75 €", () => {
    expect(trattamentoIntegrativo(15_000, 3_450, 1_955)).toBe(1_200);
    expect(trattamentoIntegrativo(8_000, 1_840, 1_955)).toBe(0);
    expect(trattamentoIntegrativo(8_200, 1_886, 1_955)).toBe(1_200);
  });

  it("tra 15.000 e 28.000 € spetta solo l'incapienza", () => {
    expect(trattamentoIntegrativo(20_000, 4_600, 2_642.31)).toBe(0);
    expect(trattamentoIntegrativo(16_000, 1_000, 1_800)).toBe(800);
    expect(trattamentoIntegrativo(28_000.01, 0, 2_000)).toBe(0);
  });
});

describe("contributi INPS 2026", () => {
  it("su 60.000 € al 9,19% aggiunge l'1% oltre 56.224 €", () => {
    expect(contributiInps(60_000, "ordinaria", true).totale).toBe(5_551.76);
  });

  it("applica il massimale di 122.295 €", () => {
    expect(contributiInps(150_000, "ordinaria", true).totale).toBe(11_899.62);
    expect(contributiInps(150_000, "ordinaria", false).totale).toBe(14_722.76);
  });

  it("accetta anche l'aliquota 9,49%", () => {
    expect(contributiInps(10_000, "maggiorata", true).totale).toBe(949);
    expect(contributiInps(50_000, "ordinaria", true).totale).toBe(4_595);
  });
});

describe("stipendio netto", () => {
  it("con RAL 30.000 € in Lombardia chiude il netto a 23.425,52 €", () => {
    const esito = calcolaStipendio(STIPENDIO_ESEMPIO);
    expect(esito.ok).toBe(true);
    if (!esito.ok) return;
    expect(esito.valore.reddito).toBe(27_243);
    expect(esito.valore.irpefLorda).toBe(6_265.89);
    expect(esito.valore.detrazioneArt13).toBe(2_044.29);
    expect(esito.valore.detrazioneCuneo).toBe(1_000);
    expect(esito.valore.irpefNetta).toBe(3_221.6);
    expect(esito.valore.addizionaleRegionale).toBe(377.94);
    expect(esito.valore.addizionaleComunale).toBe(217.94);
    expect(esito.valore.trattamentoIntegrativo).toBe(0);
    expect(esito.valore.sommaCuneo).toBe(0);
    expect(esito.valore.nettoAnnuo).toBe(23_425.52);
    expect(esito.valore.nettoMensile).toBe(1_801.96);
  });

  it("non fa pagare addizionali se l'IRPEF netta è zero e riconosce la somma del cuneo", () => {
    const esito = calcolaStipendio({
      ...STIPENDIO_ESEMPIO,
      ral: 8_000,
      mensilita: 12,
    });
    expect(esito.ok).toBe(true);
    if (!esito.ok) return;
    expect(esito.valore.inpsTotale).toBe(735.2);
    expect(esito.valore.irpefNetta).toBe(0);
    expect(esito.valore.addizionaleRegionale).toBe(0);
    expect(esito.valore.addizionaleComunale).toBe(0);
    expect(esito.valore.sommaCuneo).toBe(515.8);
    expect(esito.valore.nettoAnnuo).toBe(7_780.6);
  });

  it("fa tornare i conti: netto = lordo − trattenute + bonus", () => {
    const esito = calcolaStipendio(STIPENDIO_ESEMPIO);
    expect(esito.ok).toBe(true);
    if (!esito.ok) return;
    const { ral, inpsTotale, irpefNetta, addizionaleRegionale, addizionaleComunale, trattamentoIntegrativo, sommaCuneo, nettoAnnuo } =
      esito.valore;
    const ricostruito =
      Math.round((ral - inpsTotale - irpefNetta - addizionaleRegionale - addizionaleComunale + trattamentoIntegrativo + sommaCuneo) * 100) /
      100;
    expect(nettoAnnuo).toBe(ricostruito);
  });
});
