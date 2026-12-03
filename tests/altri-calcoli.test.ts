import { describe, expect, it } from "vitest";
import { calcolaBollo, calcolaSuperbollo, REGIONI_BOLLO } from "../src/lib/bollo";
import { calcolaCedolare } from "../src/lib/cedolare";
import { calcolaElettrodomestico, calcolaViaggio } from "../src/lib/consumi";
import { calcolaImu, CATEGORIE_IMU } from "../src/lib/imu";
import { calcolaInteresse } from "../src/lib/interesse";
import { calcolaIva } from "../src/lib/iva";
import { calcolaMutuo } from "../src/lib/mutuo";
import { calcolaTfr } from "../src/lib/tfr";
import { formatEuro, parseItalianNumber } from "../src/lib/format";
import { ADS_ENABLED, SITE_NAME, SITE_URL } from "../site.config";

describe("rata mutuo alla francese", () => {
  it("con TAN zero divide il capitale in rate uguali e chiude il debito", () => {
    const esito = calcolaMutuo({ capitale: 100_000, tanPercent: 0, anni: 10 });
    expect(esito.ok).toBe(true);
    if (!esito.ok) return;
    expect(esito.valore.rata).toBe(833.33);
    expect(esito.valore.interessiTotali).toBe(0);
    expect(esito.valore.anniPiano.at(-1)?.residuo).toBe(0);
    const capitaleRimborsato = esito.valore.anniPiano.reduce((sum, anno) => sum + Math.round(anno.capitale * 100), 0);
    expect(capitaleRimborsato).toBe(10_000_000);
  });

  it("su 150.000 € al 3% per 25 anni calcola rata, interessi e piano", () => {
    const esito = calcolaMutuo({ capitale: 150_000, tanPercent: 3, anni: 25 });
    expect(esito.ok).toBe(true);
    if (!esito.ok) return;
    const attesa = (150_000 * 0.0025) / (1 - Math.pow(1.0025, -300));
    expect(esito.valore.rata).toBe(Math.round(attesa * 100) / 100);
    expect(esito.valore.numeroRate).toBe(300);
    expect(esito.valore.anniPiano).toHaveLength(25);
    expect(esito.valore.anniPiano[0]?.mesi).toHaveLength(12);
    expect(esito.valore.anniPiano.at(-1)?.residuo).toBe(0);
    expect(esito.valore.costoTotale).toBeCloseTo(esito.valore.capitale + esito.valore.interessiTotali, 2);
    expect(esito.valore.interessiTotali).toBeGreaterThan(60_000);
  });
});

describe("bollo auto e superbollo", () => {
  it("elenca tutte le regioni e segnala Trento come non tabellata", () => {
    expect(REGIONI_BOLLO).toHaveLength(21);
    expect(REGIONI_BOLLO.find((regione) => regione.id === "trento")?.tabellata).toBe(false);
  });

  it("calcola 85 kW Euro 6 in Lombardia a 219,30 €", () => {
    const esito = calcolaBollo({
      kw: 85,
      classe: 6,
      regioneId: "lombardia",
      annoCostruzione: 2022,
      annoPagamento: 2026,
    });
    expect(esito.ok).toBe(true);
    if (!esito.ok) return;
    expect(esito.valore.bollo).toBe(219.3);
    expect(esito.valore.superbollo.importo).toBe(0);
  });

  it("oltre 100 kW usa la tariffa più alta solo sulla potenza eccedente", () => {
    const esito = calcolaBollo({
      kw: 120,
      classe: 6,
      regioneId: "lombardia",
      annoCostruzione: 2024,
      annoPagamento: 2026,
    });
    expect(esito.ok).toBe(true);
    if (!esito.ok) return;
    expect(esito.valore.bollo).toBe(335.4);
  });

  it("in Piemonte la fascia di potenza vale sull'intera vettura", () => {
    const bassa = calcolaBollo({ kw: 50, classe: 6, regioneId: "piemonte", annoCostruzione: 2024, annoPagamento: 2026 });
    const media = calcolaBollo({ kw: 85, classe: 6, regioneId: "piemonte", annoCostruzione: 2024, annoPagamento: 2026 });
    const alta = calcolaBollo({ kw: 120, classe: 6, regioneId: "piemonte", annoCostruzione: 2024, annoPagamento: 2026 });
    expect(bassa.ok && bassa.valore.bollo).toBe(129);
    expect(media.ok && media.valore.bollo).toBe(232.05);
    expect(alta.ok && alta.valore.bollo).toBe(362.6);
  });

  it("arrotonda i kW all'unità superiore", () => {
    const esito = calcolaBollo({ kw: 84.1, classe: 6, regioneId: "lombardia", annoCostruzione: 2024, annoPagamento: 2026 });
    expect(esito.ok && esito.valore.kw).toBe(85);
    expect(esito.ok && esito.valore.bollo).toBe(219.3);
  });

  it("applica le riduzioni del superbollo a 5, 10, 15 e 20 anni", () => {
    expect(calcolaSuperbollo(250, 2026, 2026).importo).toBe(1_300);
    expect(calcolaSuperbollo(250, 2021, 2026).importo).toBe(1_300);
    expect(calcolaSuperbollo(250, 2020, 2026).importo).toBe(780);
    expect(calcolaSuperbollo(250, 2015, 2026).importo).toBe(390);
    expect(calcolaSuperbollo(250, 2010, 2026).importo).toBe(195);
    expect(calcolaSuperbollo(250, 2005, 2026).importo).toBe(0);
    expect(calcolaSuperbollo(185, 2024, 2026).importo).toBe(0);
    expect(calcolaSuperbollo(186, 2024, 2026).importo).toBe(20);
    expect(calcolaSuperbollo(185.1, 2024, 2026).importo).toBe(20);
  });
});

describe("cedolare secca 2026", () => {
  it("applica 21%, 10% e 26%", () => {
    const libero = calcolaCedolare({ canone: 10_000, tipo: "libero", immobileBreve: 1 });
    const concordato = calcolaCedolare({ canone: 10_000, tipo: "concordato", immobileBreve: 1 });
    const primo = calcolaCedolare({ canone: 10_000, tipo: "breve", immobileBreve: 1 });
    const secondo = calcolaCedolare({ canone: 10_000, tipo: "breve", immobileBreve: 2 });
    expect(libero.ok && libero.valore.imposta).toBe(2_100);
    expect(concordato.ok && concordato.valore.imposta).toBe(1_000);
    expect(primo.ok && primo.valore.imposta).toBe(2_100);
    expect(secondo.ok && secondo.valore.imposta).toBe(2_600);
    expect(secondo.ok && secondo.valore.netto).toBe(7_400);
  });

  it("oltre due immobili in locazione breve segnala la presunzione di impresa e non calcola la cedolare", () => {
    const esito = calcolaCedolare({ canone: 12_000, tipo: "breve", immobileBreve: 3 });
    expect(esito.ok).toBe(true);
    if (!esito.ok) return;
    expect(esito.valore.presunzioneImpresa).toBe(true);
    expect(esito.valore.imposta).toBeNull();
  });
});

describe("TFR", () => {
  it("accantona retribuzione/13,5 meno lo 0,50%", () => {
    const esito = calcolaTfr({ retribuzione: 27_000, anni: 1, foiPercent: 0 });
    expect(esito.ok).toBe(true);
    if (!esito.ok) return;
    expect(esito.valore.quotaLorda).toBe(2_000);
    expect(esito.valore.contributoIvs).toBe(135);
    expect(esito.valore.accantonamentoAnnuo).toBe(1_865);
    expect(esito.valore.impostaSostitutivaTotale).toBe(0);
  });

  it("rivaluta con 1,5% + 75% del FOI e trattiene il 17%", () => {
    const esito = calcolaTfr({ retribuzione: 27_000, anni: 2, foiPercent: 2 });
    expect(esito.ok).toBe(true);
    if (!esito.ok) return;
    expect(esito.valore.coefficiente).toBeCloseTo(0.03, 10);
    expect(esito.valore.dettaglio[1]?.rivalutazioneLorda).toBe(55.95);
    expect(esito.valore.dettaglio[1]?.impostaSostitutiva).toBe(9.51);
    expect(esito.valore.fondoFinale).toBe(3_776.44);
  });

  it("stima la tassazione separata con l'aliquota media sul reddito di riferimento", () => {
    const esito = calcolaTfr({ retribuzione: 27_000, anni: 2, foiPercent: 2 });
    expect(esito.ok).toBe(true);
    if (!esito.ok) return;
    expect(esito.valore.baseSeparata).toBe(3_730);
    expect(esito.valore.redditoRiferimento).toBe(22_380);
    expect(esito.valore.irpefRiferimento).toBe(5_147.4);
    expect(esito.valore.impostaSeparata).toBe(857.9);
    expect(esito.valore.nettoStimato).toBe(2_918.54);
  });
});

describe("IVA", () => {
  it("aggiunge e scorpora 22%, 10%, 5% e 4%", () => {
    expect(calcolaIva({ importo: 100, aliquota: 22, modalita: "aggiunta" }).ok && calcolaIva({ importo: 100, aliquota: 22, modalita: "aggiunta" })).toMatchObject({
      ok: true,
      valore: { imponibile: 100, iva: 22, totale: 122 },
    });
    expect(calcolaIva({ importo: 122, aliquota: 22, modalita: "scorporo" })).toMatchObject({
      ok: true,
      valore: { imponibile: 100, iva: 22, totale: 122 },
    });
    expect(calcolaIva({ importo: 100, aliquota: 10, modalita: "aggiunta" })).toMatchObject({
      ok: true,
      valore: { iva: 10, totale: 110 },
    });
    expect(calcolaIva({ importo: 105, aliquota: 5, modalita: "scorporo" })).toMatchObject({
      ok: true,
      valore: { imponibile: 100, iva: 5 },
    });
    expect(calcolaIva({ importo: 104, aliquota: 4, modalita: "scorporo" })).toMatchObject({
      ok: true,
      valore: { imponibile: 100, iva: 4, totale: 104 },
    });
  });

  it("nello scorporo di un totale non tondo fa tornare imponibile e IVA", () => {
    const esito = calcolaIva({ importo: 100, aliquota: 22, modalita: "scorporo" });
    expect(esito.ok).toBe(true);
    if (!esito.ok) return;
    expect(esito.valore.imponibile).toBe(81.97);
    expect(esito.valore.iva).toBe(18.03);
    expect(esito.valore.imponibile + esito.valore.iva).toBe(100);
  });
});

describe("consumi", () => {
  it("calcola il costo del viaggio", () => {
    const esito = calcolaViaggio({ km: 100, consumo: 5, prezzo: 2, extra: 0 });
    expect(esito.ok && esito.valore.totale).toBe(10);
    expect(esito.ok && esito.valore.alKm).toBeCloseTo(0.1, 5);
  });

  it("calcola i kWh e il costo in bolletta", () => {
    const esito = calcolaElettrodomestico({ watt: 1_000, oreAlGiorno: 2, giorni: 10, prezzoKwh: 0.5 });
    expect(esito.ok && esito.valore.kwh).toBe(20);
    expect(esito.ok && esito.valore.costo).toBe(10);
  });
});

describe("IMU 2026", () => {
  it("usa i moltiplicatori di legge", () => {
    const moltiplicatore = (id: string) => CATEGORIE_IMU.find((categoria) => categoria.id === id)?.moltiplicatore;
    expect(moltiplicatore("A/2")).toBe(160);
    expect(moltiplicatore("A/10")).toBe(80);
    expect(moltiplicatore("B")).toBe(140);
    expect(moltiplicatore("C/1")).toBe(55);
    expect(moltiplicatore("C/2")).toBe(160);
    expect(moltiplicatore("C/3")).toBe(140);
    expect(moltiplicatore("D/1")).toBe(65);
    expect(moltiplicatore("D/5")).toBe(80);
  });

  it("rivaluta la rendita del 5% e applica lo 0,86%", () => {
    const esito = calcolaImu({ rendita: 100, categoriaId: "A/2", primaCasa: false, aliquota: 0.86, mesi: 12, quota: 100 });
    expect(esito.ok && esito.valore.base).toBe(16_800);
    expect(esito.ok && esito.valore.imposta).toBe(144.48);
  });

  it("esenta la prima casa ordinaria e calcola A/1 con detrazione 200 €", () => {
    const esente = calcolaImu({ rendita: 600, categoriaId: "A/3", primaCasa: true, aliquota: 0.86, mesi: 12, quota: 100 });
    expect(esente.ok && esente.valore.esente).toBe(true);
    expect(esente.ok && esente.valore.imposta).toBe(0);

    const sottoDetrazione = calcolaImu({ rendita: 100, categoriaId: "A/1", primaCasa: true, aliquota: 0.5, mesi: 12, quota: 100 });
    expect(sottoDetrazione.ok && sottoDetrazione.valore.impostaLorda).toBe(84);
    expect(sottoDetrazione.ok && sottoDetrazione.valore.imposta).toBe(0);

    const lusso = calcolaImu({ rendita: 1_000, categoriaId: "A/1", primaCasa: true, aliquota: 0.5, mesi: 12, quota: 100 });
    expect(lusso.ok && lusso.valore.imposta).toBe(640);
  });

  it("rapporta mesi e quota, detrazione compresa", () => {
    const esito = calcolaImu({ rendita: 1_000, categoriaId: "A/8", primaCasa: true, aliquota: 0.5, mesi: 6, quota: 50 });
    expect(esito.ok && esito.valore.impostaLorda).toBe(210);
    expect(esito.ok && esito.valore.detrazione).toBe(50);
    expect(esito.ok && esito.valore.imposta).toBe(160);
  });

  it("separa la quota erariale dello 0,76% sui fabbricati del gruppo D", () => {
    const esito = calcolaImu({ rendita: 1_000, categoriaId: "D/1", primaCasa: false, aliquota: 0.86, mesi: 12, quota: 100 });
    expect(esito.ok && esito.valore.base).toBe(68_250);
    expect(esito.ok && esito.valore.quotaStato).toBe(518.7);
    expect(esito.ok && esito.valore.imposta).toBe(586.95);
  });
});

describe("interesse composto", () => {
  it("capitalizza anno per anno senza versamenti", () => {
    const esito = calcolaInteresse({
      capitale: 1_000,
      versamento: 0,
      frequenza: "nessuno",
      rendimento: 10,
      anni: 2,
      capitalizzazione: "annuale",
      imposta: "nessuna",
    });
    expect(esito.ok).toBe(true);
    if (!esito.ok) return;
    expect(esito.valore.anni[0]?.valore).toBe(1_100);
    expect(esito.valore.anni[1]?.valore).toBe(1_210);
  });

  it("con rendimento zero somma solo i versamenti", () => {
    const esito = calcolaInteresse({
      capitale: 0,
      versamento: 100,
      frequenza: "mensile",
      rendimento: 0,
      anni: 2,
      capitalizzazione: "mensile",
      imposta: "nessuna",
    });
    expect(esito.ok && esito.valore.valoreFinale).toBe(2_400);
  });

  it("il versamento annuo entra a fine anno, dopo gli interessi", () => {
    const esito = calcolaInteresse({
      capitale: 0,
      versamento: 1_000,
      frequenza: "annuale",
      rendimento: 10,
      anni: 2,
      capitalizzazione: "annuale",
      imposta: "nessuna",
    });
    expect(esito.ok).toBe(true);
    if (!esito.ok) return;
    expect(esito.valore.anni[0]?.valore).toBe(1_000);
    expect(esito.valore.anni[1]?.valore).toBe(2_100);
  });

  it("stima l'imposta al 26% o al 12,5% sul guadagno", () => {
    const base = {
      capitale: 1_000,
      versamento: 0,
      frequenza: "nessuno" as const,
      rendimento: 10,
      anni: 1,
      capitalizzazione: "annuale" as const,
    };
    const al26 = calcolaInteresse({ ...base, imposta: "capitali" });
    const al125 = calcolaInteresse({ ...base, imposta: "titoli" });
    expect(al26.ok && al26.valore.imposta).toBe(26);
    expect(al26.ok && al26.valore.valoreNetto).toBe(1_074);
    expect(al125.ok && al125.valore.imposta).toBe(12.5);
    expect(al125.ok && al125.valore.valoreNetto).toBe(1_087.5);
  });
});

describe("formato italiano e configurazione", () => {
  it("scrive gli euro all'italiana e legge sia la virgola sia il punto", () => {
    expect(formatEuro(1234.56)).toBe("1.234,56 €");
    expect(formatEuro(-1234.5)).toBe("−1.234,50 €");
    expect(parseItalianNumber("1.234,56")).toBe(1234.56);
    expect(parseItalianNumber("30.000")).toBe(30_000);
    expect(parseItalianNumber("1234,56")).toBe(1234.56);
    expect(parseItalianNumber("1234.56")).toBe(1234.56);
    expect(parseItalianNumber("abc")).toBeNull();
  });

  it("tiene nome, dominio e pubblicità nel file centrale", () => {
    expect(SITE_NAME).toBe("Pronto Conti");
    expect(SITE_URL).toBe("https://prontoconti.com");
    expect(ADS_ENABLED).toBe(false);
  });
});
