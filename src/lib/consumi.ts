import { euro, fallito, riuscito, type Esito } from "./money";

export type Carburante = "benzina" | "diesel" | "gpl" | "elettrico";

export interface ViaggioInput {
  km: number;
  /** Litri o kWh ogni 100 km. */
  consumo: number;
  prezzo: number;
  extra: number;
}

export interface ViaggioValore {
  km: number;
  unita: number;
  costoEnergia: number;
  extra: number;
  totale: number;
  alKm: number;
}

export interface ElettrodomesticoInput {
  watt: number;
  oreAlGiorno: number;
  giorni: number;
  prezzoKwh: number;
}

export interface ElettrodomesticoValore {
  kwh: number;
  costo: number;
  costoGiorno: number;
}

export const VIAGGIO_ESEMPIO: ViaggioInput = {
  km: 350,
  consumo: 6.5,
  prezzo: 1.85,
  extra: 0,
};

export const ELETTRODOMESTICO_ESEMPIO: ElettrodomesticoInput = {
  watt: 150,
  oreAlGiorno: 8,
  giorni: 365,
  prezzoKwh: 0.3,
};

export const PRESET_CARBURANTE: Record<
  Carburante,
  { label: string; unita: string; consumo: number; prezzo: number; hint: string }
> = {
  benzina: {
    label: "Benzina",
    unita: "litri",
    consumo: 6.5,
    prezzo: 1.85,
    hint: "Esempio: 6,5 litri ogni 100 km e 1,85 € al litro. Aggiorna con il prezzo che paghi.",
  },
  diesel: {
    label: "Diesel",
    unita: "litri",
    consumo: 5.5,
    prezzo: 1.75,
    hint: "Esempio: 5,5 litri ogni 100 km e 1,75 € al litro. Aggiorna con il prezzo che paghi.",
  },
  gpl: {
    label: "GPL",
    unita: "litri",
    consumo: 8.5,
    prezzo: 0.75,
    hint: "Esempio: 8,5 litri ogni 100 km e 0,75 € al litro. Aggiorna con il prezzo che paghi.",
  },
  elettrico: {
    label: "Elettrico",
    unita: "kWh",
    consumo: 16,
    prezzo: 0.3,
    hint: "Esempio: 16 kWh ogni 100 km e 0,30 € al kWh, come una ricarica a casa. Alla colonnina il prezzo è un altro.",
  },
};

export const PRESET_ELETTRODOMESTICI: readonly { nome: string; watt: number; ore: number }[] = [
  { nome: "Frigorifero", watt: 150, ore: 8 },
  { nome: "Lavatrice", watt: 800, ore: 0.5 },
  { nome: "Lavastoviglie", watt: 1_200, ore: 0.5 },
  { nome: "Forno", watt: 2_000, ore: 0.4 },
  { nome: "Condizionatore", watt: 900, ore: 4 },
  { nome: "Televisore", watt: 80, ore: 3 },
  { nome: "Lampadina LED", watt: 8, ore: 5 },
  { nome: "Asciugacapelli", watt: 1_800, ore: 0.15 },
];

/** Costo del viaggio: (km / 100) × consumo × prezzo, più pedaggi o altri extra. */
export function calcolaViaggio(input: ViaggioInput): Esito<ViaggioValore> {
  if (!Number.isFinite(input.km) || input.km <= 0) return fallito("Inserisci i chilometri del viaggio.");
  if (input.km > 100_000) return fallito("Per questa stima il viaggio può arrivare a 100.000 km.");
  if (!Number.isFinite(input.consumo) || input.consumo <= 0) {
    return fallito("Inserisci il consumo ogni 100 km.");
  }
  if (!Number.isFinite(input.prezzo) || input.prezzo < 0) return fallito("Inserisci il prezzo del carburante o dell'energia.");
  if (!Number.isFinite(input.extra) || input.extra < 0) return fallito("Pedaggi e extra non possono essere negativi.");

  const unita = (input.km / 100) * input.consumo;
  const costoEnergia = unita * input.prezzo;
  const totale = costoEnergia + input.extra;
  return riuscito({
    km: input.km,
    unita,
    costoEnergia: euro(costoEnergia),
    extra: euro(input.extra),
    totale: euro(totale),
    alKm: totale / input.km,
  });
}

/** kWh = (watt / 1000) × ore al giorno × giorni. Il costo è kWh × prezzo. */
export function calcolaElettrodomestico(input: ElettrodomesticoInput): Esito<ElettrodomesticoValore> {
  if (!Number.isFinite(input.watt) || input.watt < 0) return fallito("Inserisci la potenza in watt.");
  if (input.watt > 20_000) return fallito("La potenza supera il limite di questa stima.");
  if (!Number.isFinite(input.oreAlGiorno) || input.oreAlGiorno < 0 || input.oreAlGiorno > 24) {
    return fallito("Le ore al giorno vanno da 0 a 24.");
  }
  if (!Number.isFinite(input.giorni) || input.giorni < 0 || input.giorni > 366) {
    return fallito("I giorni vanno da 0 a 366.");
  }
  if (!Number.isFinite(input.prezzoKwh) || input.prezzoKwh < 0) {
    return fallito("Inserisci il prezzo al kWh della tua bolletta.");
  }

  const kwh = (input.watt / 1000) * input.oreAlGiorno * input.giorni;
  const costo = kwh * input.prezzoKwh;
  return riuscito({
    kwh,
    costo: euro(costo),
    costoGiorno: input.giorni > 0 ? costo / input.giorni : 0,
  });
}
