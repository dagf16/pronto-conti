import { describe, expect, it } from "vitest";
import { addizionaleComunale, addizionaleRegionale, REGIONI_IRPEF } from "../src/lib/addizionali";

describe("addizionali regionali 2026", () => {
  it("copre 19 regioni e le due province autonome", () => {
    expect(REGIONI_IRPEF).toHaveLength(21);
  });

  it("replica gli importi di controllo pubblicati per gli scaglioni", () => {
    expect(addizionaleRegionale(20_000, "abruzzo")).toBe(334);
    expect(addizionaleRegionale(30_000, "abruzzo")).toBe(525);
    expect(addizionaleRegionale(45_000, "abruzzo")).toBe(955.5);

    expect(addizionaleRegionale(20_000, "basilicata")).toBe(246);
    expect(addizionaleRegionale(45_000, "calabria")).toBe(778.5);
    expect(addizionaleRegionale(30_000, "campania")).toBe(708.3);
    expect(addizionaleRegionale(45_000, "campania")).toBe(1_188.3);
    expect(addizionaleRegionale(20_000, "emilia-romagna")).toBe(296);
    expect(addizionaleRegionale(30_000, "emilia-romagna")).toBe(506);
    expect(addizionaleRegionale(45_000, "emilia-romagna")).toBe(923);

    expect(addizionaleRegionale(10_000, "friuli-venezia-giulia")).toBe(70);
    expect(addizionaleRegionale(20_000, "friuli-venezia-giulia")).toBe(246);
    expect(addizionaleRegionale(20_000, "lazio")).toBe(346);
    expect(addizionaleRegionale(28_000, "lazio")).toBe(484.4);
    expect(addizionaleRegionale(30_000, "lazio")).toBe(699);
    expect(addizionaleRegionale(45_000, "lazio")).toBe(1_258.5);

    expect(addizionaleRegionale(30_000, "liguria")).toBe(408);
    expect(addizionaleRegionale(45_000, "liguria")).toBe(885);
    expect(addizionaleRegionale(20_000, "lombardia")).toBe(263.5);
    expect(addizionaleRegionale(30_000, "lombardia")).toBe(424.3);
    expect(addizionaleRegionale(45_000, "lombardia")).toBe(682.3);
    expect(addizionaleRegionale(20_000, "marche")).toBe(261);
    expect(addizionaleRegionale(45_000, "marche")).toBe(672.4);
    expect(addizionaleRegionale(20_000, "molise")).toBe(416);
    expect(addizionaleRegionale(30_000, "molise")).toBe(667);
    expect(addizionaleRegionale(45_000, "molise")).toBe(1_211.5);

    expect(addizionaleRegionale(20_000, "piemonte")).toBe(377);
    expect(addizionaleRegionale(45_000, "piemonte")).toBe(1_154.1);
    expect(addizionaleRegionale(30_000, "puglia")).toBe(541);
    expect(addizionaleRegionale(45_000, "toscana")).toBe(963.3);
    expect(addizionaleRegionale(20_000, "sardegna")).toBe(246);
    expect(addizionaleRegionale(30_000, "sicilia")).toBe(369);
    expect(addizionaleRegionale(45_000, "veneto")).toBe(553.5);
  });

  it("applica esenzioni, aliquote sull'intero reddito e detrazioni particolari", () => {
    expect(addizionaleRegionale(20_000, "bolzano")).toBe(0);
    expect(addizionaleRegionale(45_000, "bolzano")).toBe(123);
    expect(addizionaleRegionale(20_000, "trento")).toBe(0);
    expect(addizionaleRegionale(30_000, "trento")).toBe(0);
    expect(addizionaleRegionale(45_000, "trento")).toBe(553.5);
    expect(addizionaleRegionale(10_000, "valle-d-aosta")).toBe(0);
    expect(addizionaleRegionale(20_000, "valle-d-aosta")).toBe(246);
    expect(addizionaleRegionale(20_000, "umbria")).toBe(246);
    expect(addizionaleRegionale(30_000, "umbria")).toBe(564.5);
    expect(addizionaleRegionale(45_000, "umbria")).toBe(1_032.5);
  });
});

describe("addizionale comunale", () => {
  it("non tassa chi resta entro la soglia e, oltre, usa l'intero reddito", () => {
    expect(addizionaleComunale(15_000, 0.8, 15_000)).toBe(0);
    expect(addizionaleComunale(20_000, 0.8, 15_000)).toBe(160);
    expect(addizionaleComunale(27_243, 0.8, 0)).toBe(217.94);
  });
});
