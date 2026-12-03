import { euro, fallito, riuscito, type Esito } from "./money";

export type ClasseEuro = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** Tariffa in centesimi di euro per kW: [fino a 100 kW, oltre 100 kW]. */
type Coppia = readonly [number, number];

const ERARIALE: Record<ClasseEuro, Coppia> = {
  0: [300, 450],
  1: [290, 435],
  2: [280, 420],
  3: [270, 405],
  4: [258, 387],
  5: [258, 387],
  6: [258, 387],
};

function classi(e0: Coppia, e1: Coppia, e2: Coppia, e3: Coppia, e456: Coppia): Record<ClasseEuro, Coppia> {
  return { 0: e0, 1: e1, 2: e2, 3: e3, 4: e456, 5: e456, 6: e456 };
}

interface FasciaPotenza {
  finoA: number | null;
  tariffe: Record<ClasseEuro, Coppia>;
}

export interface RegioneBollo {
  id: string;
  nome: string;
  tabellata: boolean;
  nota: string;
  tariffe?: Record<ClasseEuro, Coppia>;
  fasce?: readonly FasciaPotenza[];
}

const NOTA_ERARIALE =
  "Questa regione applica la tariffa erariale, senza una maggiorazione distinta in tabella: 2,58 €/kW fino a 100 kW e 3,87 €/kW oltre, per Euro 4, 5 e 6.";

function regioneErariale(id: string, nome: string): RegioneBollo {
  return { id, nome, tabellata: true, nota: NOTA_ERARIALE, tariffe: ERARIALE };
}

/**
 * Tariffe della tassa automobilistica 2026, in centesimi di euro per kW.
 * I primi 100 kW usano la tariffa bassa, i kW oltre 100 quella alta.
 * Il Piemonte sceglie la tariffa in base alla fascia di potenza dell'intera vettura.
 * Per la Provincia di Trento le fonti non sono allineate: si usa la tariffa erariale
 * e la pagina lo dice in modo esplicito.
 */
export const REGIONI_BOLLO: readonly RegioneBollo[] = [
  {
    id: "abruzzo",
    nome: "Abruzzo",
    tabellata: true,
    nota: "Tariffa regionale 2026. Per Euro 4, 5 e 6: 3,12 €/kW fino a 100 kW e 4,69 €/kW oltre.",
    tariffe: classi([363, 545], [351, 527], [339, 508], [327, 491], [312, 469]),
  },
  regioneErariale("basilicata", "Basilicata"),
  {
    id: "calabria",
    nome: "Calabria",
    tabellata: true,
    nota: "Tariffa regionale. La Calabria gestisce la tassa in proprio: per Euro 4, 5 e 6, 2,84 €/kW fino a 100 kW e 4,26 €/kW oltre.",
    tariffe: classi([330, 495], [319, 479], [308, 462], [297, 446], [284, 426]),
  },
  {
    id: "campania",
    nome: "Campania",
    tabellata: true,
    nota: "Tariffa regionale 2026. Per Euro 4, 5 e 6: 3,12 €/kW fino a 100 kW e 4,69 €/kW oltre.",
    tariffe: classi([363, 545], [351, 527], [339, 508], [327, 491], [312, 469]),
  },
  {
    id: "emilia-romagna",
    nome: "Emilia-Romagna",
    tabellata: true,
    nota: "Tariffa regionale. Per Euro 4, 5 e 6: 2,84 €/kW fino a 100 kW e 4,26 €/kW oltre.",
    tariffe: classi([330, 490], [319, 478], [307, 462], [297, 445], [284, 426]),
  },
  regioneErariale("friuli-venezia-giulia", "Friuli Venezia Giulia"),
  {
    id: "lazio",
    nome: "Lazio",
    tabellata: true,
    nota: "Tariffa regionale. Per Euro 4, 5 e 6: 2,84 €/kW fino a 100 kW e 4,26 €/kW oltre.",
    tariffe: classi([330, 495], [319, 479], [308, 462], [297, 446], [284, 426]),
  },
  {
    id: "liguria",
    nome: "Liguria",
    tabellata: true,
    nota: "Tariffa regionale. La Liguria gestisce la tassa in proprio: per Euro 4, 5 e 6, 2,84 €/kW fino a 100 kW e 4,26 €/kW oltre.",
    tariffe: classi([330, 495], [319, 479], [308, 462], [297, 446], [284, 426]),
  },
  regioneErariale("lombardia", "Lombardia"),
  {
    id: "marche",
    nome: "Marche",
    tabellata: true,
    nota: "Tariffa regionale. Le Marche gestiscono la tassa in proprio: per Euro 4, 5 e 6, 2,79 €/kW fino a 100 kW e 4,18 €/kW oltre.",
    tariffe: classi([324, 486], [313, 470], [302, 454], [292, 437], [279, 418]),
  },
  {
    id: "molise",
    nome: "Molise",
    tabellata: true,
    nota: "Tariffa regionale. Il Molise gestisce la tassa in proprio: per Euro 4, 5 e 6, 2,76 €/kW fino a 100 kW e 4,14 €/kW oltre.",
    tariffe: classi([353, 530], [338, 507], [324, 485], [309, 463], [276, 414]),
  },
  {
    id: "piemonte",
    nome: "Piemonte",
    tabellata: true,
    nota: "In Piemonte la tariffa dipende anche dalla fascia di potenza e vale per l'intera vettura. Il Piemonte gestisce la tassa in proprio.",
    fasce: [
      {
        finoA: 53,
        tariffe: classi([300, 300], [290, 290], [280, 280], [270, 270], [258, 258]),
      },
      {
        finoA: 100,
        tariffe: classi([318, 318], [307, 307], [297, 297], [286, 286], [273, 273]),
      },
      {
        finoA: 130,
        tariffe: classi([324, 486], [313, 470], [302, 454], [292, 437], [279, 418]),
      },
      {
        finoA: null,
        tariffe: classi([330, 495], [319, 479], [308, 462], [297, 446], [284, 426]),
      },
    ],
  },
  regioneErariale("puglia", "Puglia"),
  regioneErariale("sardegna", "Sardegna"),
  regioneErariale("sicilia", "Sicilia"),
  {
    id: "toscana",
    nome: "Toscana",
    tabellata: true,
    nota: "Tariffa regionale. Per Euro 4, 5 e 6: 2,71 €/kW fino a 100 kW e 4,26 €/kW oltre.",
    tariffe: classi([347, 545], [335, 537], [323, 508], [312, 491], [271, 426]),
  },
  {
    id: "bolzano",
    nome: "Provincia autonoma di Bolzano",
    tabellata: true,
    nota: "Bolzano distingue Euro 4, Euro 5 ed Euro 6. Euro 6: 1,96 €/kW fino a 100 kW e 2,94 €/kW oltre.",
    tariffe: {
      0: [270, 405],
      1: [261, 392],
      2: [252, 378],
      3: [243, 365],
      4: [232, 348],
      5: [209, 313],
      6: [196, 294],
    },
  },
  {
    id: "trento",
    nome: "Provincia autonoma di Trento",
    tabellata: false,
    nota: "Per la Provincia autonoma di Trento non risulta una tariffa provinciale univoca nelle fonti usate per questa tabella. L'importo è calcolato con la tariffa erariale di riferimento: controlla il tariffario della Provincia prima di pagare.",
    tariffe: ERARIALE,
  },
  regioneErariale("umbria", "Umbria"),
  regioneErariale("valle-d-aosta", "Valle d'Aosta"),
  {
    id: "veneto",
    nome: "Veneto",
    tabellata: true,
    nota: "Tariffa regionale. Il Veneto gestisce la tassa in proprio: per Euro 4, 5 e 6, 2,84 €/kW fino a 100 kW e 4,26 €/kW oltre.",
    tariffe: classi([330, 495], [319, 479], [308, 462], [297, 446], [284, 426]),
  },
];

export function trovaRegioneBollo(id: string): RegioneBollo | undefined {
  return REGIONI_BOLLO.find((regione) => regione.id === id);
}

export interface BolloInput {
  kw: number;
  classe: ClasseEuro;
  regioneId: string;
  annoCostruzione: number;
  annoPagamento: number;
}

export interface SuperbolloValore {
  dovuto: boolean;
  kwOltre: number;
  euroPerKw: number;
  importo: number;
  descrizione: string;
}

export interface BolloValore {
  kw: number;
  bollo: number;
  superbollo: SuperbolloValore;
  totale: number;
  regioneNome: string;
  tabellata: boolean;
  nota: string;
  tariffaBassa: number;
  tariffaAlta: number;
}

export const BOLLO_ESEMPIO: BolloInput = {
  kw: 85,
  classe: 6,
  regioneId: "lombardia",
  annoCostruzione: 2022,
  annoPagamento: 2026,
};

function importoBollo(kw: number, coppia: Coppia): number {
  const [bassa, alta] = coppia;
  if (kw <= 100) return (kw * bassa) / 100;
  return (100 * bassa + (kw - 100) * alta) / 100;
}

function coppiaRegione(regione: RegioneBollo, kw: number, classe: ClasseEuro): Coppia {
  if (regione.fasce) {
    const fascia = regione.fasce.find((candidata) => candidata.finoA == null || kw <= candidata.finoA);
    return fascia?.tariffe[classe] ?? ERARIALE[classe];
  }
  return regione.tariffe?.[classe] ?? ERARIALE[classe];
}

/**
 * Superbollo, art. 23, comma 21, del decreto-legge 6 luglio 2011, n. 98.
 * 20 € per ogni kW oltre 185. Dopo 5, 10 e 15 anni dalla costruzione l'importo
 * diventa il 60%, il 30% e il 15%. Dopo 20 anni non è dovuto.
 * I periodi decorrono dal 1° gennaio dell'anno successivo a quello di costruzione.
 */
export function calcolaSuperbollo(kw: number, annoCostruzione: number, annoPagamento: number): SuperbolloValore {
  const kwInteri = Math.ceil(kw);
  const kwOltre = Math.max(0, kwInteri - 185);
  if (kwOltre === 0) {
    return {
      dovuto: false,
      kwOltre: 0,
      euroPerKw: 0,
      importo: 0,
      descrizione: "Il superbollo non è dovuto: la potenza non supera 185 kW.",
    };
  }
  const anniDecorsi = annoPagamento - annoCostruzione - 1;
  let euroPerKw = 20;
  let descrizione = "Importo intero: 20 € per ogni kW oltre 185.";
  if (anniDecorsi >= 20) {
    return {
      dovuto: false,
      kwOltre,
      euroPerKw: 0,
      importo: 0,
      descrizione: "Superbollo non dovuto: sono decorsi 20 anni dalla costruzione. Il conteggio parte dal 1° gennaio dell'anno successivo.",
    };
  }
  if (anniDecorsi >= 15) {
    euroPerKw = 3;
    descrizione = "Dopo 15 anni l'importo è il 15%: 3 € per ogni kW oltre 185.";
  } else if (anniDecorsi >= 10) {
    euroPerKw = 6;
    descrizione = "Dopo 10 anni l'importo è il 30%: 6 € per ogni kW oltre 185.";
  } else if (anniDecorsi >= 5) {
    euroPerKw = 12;
    descrizione = "Dopo 5 anni l'importo è il 60%: 12 € per ogni kW oltre 185.";
  }
  return {
    dovuto: true,
    kwOltre,
    euroPerKw,
    importo: kwOltre * euroPerKw,
    descrizione,
  };
}

export function calcolaBollo(input: BolloInput): Esito<BolloValore> {
  if (!Number.isFinite(input.kw) || input.kw <= 0) return fallito("Inserisci la potenza in kW, maggiore di zero.");
  if (input.kw > 2_000) return fallito("La potenza supera il limite di questa stima.");
  if (!Number.isInteger(input.classe) || input.classe < 0 || input.classe > 6) {
    return fallito("Scegli una classe ambientale da Euro 0 a Euro 6.");
  }
  const regione = trovaRegioneBollo(input.regioneId);
  if (!regione) return fallito("Scegli la regione o la provincia autonoma.");
  if (!Number.isInteger(input.annoCostruzione) || input.annoCostruzione < 1950 || input.annoCostruzione > 2100) {
    return fallito("Inserisci l'anno di costruzione tra il 1950 e il 2100.");
  }
  if (!Number.isInteger(input.annoPagamento) || input.annoPagamento < input.annoCostruzione) {
    return fallito("L'anno del pagamento non può precedere l'anno di costruzione.");
  }

  const kw = Math.ceil(input.kw);
  const coppia = coppiaRegione(regione, kw, input.classe);
  const bollo = euro(importoBollo(kw, coppia));
  const superbollo = calcolaSuperbollo(kw, input.annoCostruzione, input.annoPagamento);

  return riuscito({
    kw,
    bollo,
    superbollo,
    totale: euro(bollo + superbollo.importo),
    regioneNome: regione.nome,
    tabellata: regione.tabellata,
    nota: regione.nota,
    tariffaBassa: coppia[0] / 100,
    tariffaAlta: coppia[1] / 100,
  });
}
