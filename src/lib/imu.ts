import { euro, fallito, riuscito, type Esito } from "./money";

export interface CategoriaImu {
  id: string;
  gruppo: string;
  etichetta: string;
  moltiplicatore: number;
  lusso: boolean;
  gruppoD: boolean;
}

export const CATEGORIE_IMU: readonly CategoriaImu[] = [
  { id: "A/1", gruppo: "Abitazioni", etichetta: "A/1 — Abitazioni di tipo signorile", moltiplicatore: 160, lusso: true, gruppoD: false },
  { id: "A/2", gruppo: "Abitazioni", etichetta: "A/2 — Abitazioni di tipo civile", moltiplicatore: 160, lusso: false, gruppoD: false },
  { id: "A/3", gruppo: "Abitazioni", etichetta: "A/3 — Abitazioni di tipo economico", moltiplicatore: 160, lusso: false, gruppoD: false },
  { id: "A/4", gruppo: "Abitazioni", etichetta: "A/4 — Abitazioni di tipo popolare", moltiplicatore: 160, lusso: false, gruppoD: false },
  { id: "A/5", gruppo: "Abitazioni", etichetta: "A/5 — Abitazioni ultrapopolari", moltiplicatore: 160, lusso: false, gruppoD: false },
  { id: "A/6", gruppo: "Abitazioni", etichetta: "A/6 — Abitazioni rurali", moltiplicatore: 160, lusso: false, gruppoD: false },
  { id: "A/7", gruppo: "Abitazioni", etichetta: "A/7 — Abitazioni in villini", moltiplicatore: 160, lusso: false, gruppoD: false },
  { id: "A/8", gruppo: "Abitazioni", etichetta: "A/8 — Abitazioni in ville", moltiplicatore: 160, lusso: true, gruppoD: false },
  { id: "A/9", gruppo: "Abitazioni", etichetta: "A/9 — Castelli e palazzi di pregio", moltiplicatore: 160, lusso: true, gruppoD: false },
  { id: "A/10", gruppo: "Abitazioni", etichetta: "A/10 — Uffici e studi privati", moltiplicatore: 80, lusso: false, gruppoD: false },
  { id: "A/11", gruppo: "Abitazioni", etichetta: "A/11 — Abitazioni tipiche dei luoghi", moltiplicatore: 160, lusso: false, gruppoD: false },
  { id: "B", gruppo: "Altri fabbricati", etichetta: "Gruppo B — alloggi collettivi", moltiplicatore: 140, lusso: false, gruppoD: false },
  { id: "C/1", gruppo: "Altri fabbricati", etichetta: "C/1 — Negozi e botteghe", moltiplicatore: 55, lusso: false, gruppoD: false },
  { id: "C/2", gruppo: "Altri fabbricati", etichetta: "C/2 — Magazzini e locali di deposito", moltiplicatore: 160, lusso: false, gruppoD: false },
  { id: "C/3", gruppo: "Altri fabbricati", etichetta: "C/3 — Laboratori per arti e mestieri", moltiplicatore: 140, lusso: false, gruppoD: false },
  { id: "C/4", gruppo: "Altri fabbricati", etichetta: "C/4 — Fabbricati per attività sportive", moltiplicatore: 140, lusso: false, gruppoD: false },
  { id: "C/5", gruppo: "Altri fabbricati", etichetta: "C/5 — Stabilimenti balneari", moltiplicatore: 140, lusso: false, gruppoD: false },
  { id: "C/6", gruppo: "Altri fabbricati", etichetta: "C/6 — Stalle, scuderie, rimesse", moltiplicatore: 160, lusso: false, gruppoD: false },
  { id: "C/7", gruppo: "Altri fabbricati", etichetta: "C/7 — Tettoie chiuse o aperte", moltiplicatore: 160, lusso: false, gruppoD: false },
  { id: "D/1", gruppo: "Gruppo D", etichetta: "D/1 — Opifici", moltiplicatore: 65, lusso: false, gruppoD: true },
  { id: "D/2", gruppo: "Gruppo D", etichetta: "D/2 — Alberghi e pensioni", moltiplicatore: 65, lusso: false, gruppoD: true },
  { id: "D/3", gruppo: "Gruppo D", etichetta: "D/3 — Teatri, cinema, sale per concerti", moltiplicatore: 65, lusso: false, gruppoD: true },
  { id: "D/4", gruppo: "Gruppo D", etichetta: "D/4 — Case di cura e ospedali", moltiplicatore: 65, lusso: false, gruppoD: true },
  { id: "D/5", gruppo: "Gruppo D", etichetta: "D/5 — Istituti di credito e assicurazione", moltiplicatore: 80, lusso: false, gruppoD: true },
  { id: "D/6", gruppo: "Gruppo D", etichetta: "D/6 — Fabbricati per attività sportive a fini di lucro", moltiplicatore: 65, lusso: false, gruppoD: true },
  { id: "D/7", gruppo: "Gruppo D", etichetta: "D/7 — Fabbricati industriali", moltiplicatore: 65, lusso: false, gruppoD: true },
  { id: "D/8", gruppo: "Gruppo D", etichetta: "D/8 — Fabbricati commerciali", moltiplicatore: 65, lusso: false, gruppoD: true },
  { id: "D/9", gruppo: "Gruppo D", etichetta: "D/9 — Edifici galleggianti o sospesi", moltiplicatore: 65, lusso: false, gruppoD: true },
  { id: "D/10", gruppo: "Gruppo D", etichetta: "D/10 — Fabbricati per funzioni produttive agricole", moltiplicatore: 65, lusso: false, gruppoD: true },
];

export interface ImuInput {
  rendita: number;
  categoriaId: string;
  primaCasa: boolean;
  /** Aliquota in percentuale: 0,86 significa 0,86%. */
  aliquota: number;
  mesi: number;
  /** Quota di possesso in percentuale: 100 significa l'intero. */
  quota: number;
}

export interface ImuValore {
  categoria: string;
  moltiplicatore: number;
  renditaRivalutata: number;
  base: number;
  aliquota: number;
  mesi: number;
  quota: number;
  impostaLorda: number;
  detrazione: number;
  imposta: number;
  esente: boolean;
  motivo: string;
  quotaStato: number | null;
  quotaComune: number | null;
}

export const IMU_ESEMPIO: ImuInput = {
  rendita: 600,
  categoriaId: "A/2",
  primaCasa: false,
  aliquota: 0.86,
  mesi: 12,
  quota: 100,
};

export function trovaCategoriaImu(id: string): CategoriaImu | undefined {
  return CATEGORIE_IMU.find((categoria) => categoria.id === id);
}

/**
 * IMU 2026, legge 27 dicembre 2019, n. 160, art. 1.
 * Base = rendita catastale × 1,05 × moltiplicatore di categoria.
 * Aliquota base degli altri fabbricati: 0,86%, modificabile con quella del comune.
 * Abitazione principale esente, salvo A/1, A/8 e A/9: per quelle, aliquota base 0,50%
 * e detrazione di 200 € rapportata a mesi e quota.
 * Per il gruppo D, 0,76% della base è riservato allo Stato.
 */
export function calcolaImu(input: ImuInput): Esito<ImuValore> {
  const categoria = trovaCategoriaImu(input.categoriaId);
  if (!categoria) return fallito("Scegli la categoria catastale.");
  if (!Number.isFinite(input.rendita) || input.rendita < 0) {
    return fallito("Inserisci la rendita catastale, pari a zero o maggiore.");
  }
  if (input.rendita > 1_000_000) return fallito("La rendita supera il limite di questa stima.");
  if (!Number.isInteger(input.mesi) || input.mesi < 1 || input.mesi > 12) {
    return fallito("I mesi di possesso vanno da 1 a 12.");
  }
  if (!Number.isFinite(input.quota) || input.quota <= 0 || input.quota > 100) {
    return fallito("La quota di possesso va da un valore appena sopra zero fino a 100%.");
  }
  if (!Number.isFinite(input.aliquota) || input.aliquota < 0 || input.aliquota > 1.14) {
    return fallito("L'aliquota IMU va da 0% a 1,14%.");
  }

  const quota = input.quota / 100;
  const periodo = (input.mesi / 12) * quota;
  const renditaRivalutata = (input.rendita * 105) / 100;
  const base = (input.rendita * 105 * categoria.moltiplicatore) / 100;
  const abitazione = categoria.id.startsWith("A/");

  if (input.primaCasa && !abitazione) {
    return fallito(
      "L'esenzione per abitazione principale riguarda gli immobili del gruppo A. Per negozi, uffici del gruppo C o D togli la spunta e usa l'aliquota del comune.",
    );
  }

  if (input.primaCasa && abitazione && !categoria.lusso) {
    return riuscito({
      categoria: categoria.etichetta,
      moltiplicatore: categoria.moltiplicatore,
      renditaRivalutata: euro(renditaRivalutata),
      base: euro(base),
      aliquota: 0,
      mesi: input.mesi,
      quota: input.quota,
      impostaLorda: 0,
      detrazione: 0,
      imposta: 0,
      esente: true,
      motivo:
        "Abitazione principale di categoria diversa da A/1, A/8 e A/9: l'IMU non è dovuta. La base è mostrata solo per capire il passaggio.",
      quotaStato: null,
      quotaComune: null,
    });
  }

  const impostaLorda = euro(base * (input.aliquota / 100) * periodo);
  const detrazione = categoria.lusso && input.primaCasa ? euro(200 * periodo) : 0;
  const imposta = euro(Math.max(0, impostaLorda - detrazione));
  const quotaStato = categoria.gruppoD
    ? euro(base * (Math.min(0.76, input.aliquota) / 100) * periodo)
    : null;
  const quotaComune = quotaStato == null ? null : euro(Math.max(0, impostaLorda - quotaStato));

  return riuscito({
    categoria: categoria.etichetta,
    moltiplicatore: categoria.moltiplicatore,
    renditaRivalutata: euro(renditaRivalutata),
    base: euro(base),
    aliquota: input.aliquota,
    mesi: input.mesi,
    quota: input.quota,
    impostaLorda,
    detrazione,
    imposta,
    esente: false,
    motivo:
      categoria.lusso && input.primaCasa
        ? "Abitazione principale di lusso (A/1, A/8 o A/9): si paga l'IMU, con la detrazione di 200 € rapportata a mesi e quota."
        : "Fabbricato diverso dall'abitazione principale esente. L'aliquota è quella che hai inserito: la base di legge, se il comune non ne delibera un'altra, è 0,86%.",
    quotaStato,
    quotaComune,
  });
}
