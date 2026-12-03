import { euro, fallito, riuscito, type Esito } from "./money";

export const ALIQUOTE_IVA = [22, 10, 5, 4] as const;
export type AliquotaIva = (typeof ALIQUOTE_IVA)[number];
export type ModalitaIva = "aggiunta" | "scorporo";

export interface IvaInput {
  importo: number;
  aliquota: AliquotaIva;
  modalita: ModalitaIva;
}

export interface IvaValore {
  modalita: ModalitaIva;
  aliquota: AliquotaIva;
  imponibile: number;
  iva: number;
  totale: number;
}

export const IVA_ESEMPIO: IvaInput = {
  importo: 100,
  aliquota: 22,
  modalita: "aggiunta",
};

function aliquotaValida(aliquota: number): aliquota is AliquotaIva {
  return (ALIQUOTE_IVA as readonly number[]).includes(aliquota);
}

/**
 * Aggiunta: IVA = imponibile × aliquota, totale = imponibile + IVA.
 * Scorporo: imponibile = totale / (1 + aliquota), IVA = totale − imponibile.
 */
export function calcolaIva(input: IvaInput): Esito<IvaValore> {
  if (!Number.isFinite(input.importo) || input.importo < 0) {
    return fallito("Inserisci un importo pari a zero o maggiore.");
  }
  if (input.importo > 100_000_000) {
    return fallito("L'importo supera il limite di questa stima.");
  }
  if (!aliquotaValida(input.aliquota)) {
    return fallito("Scegli un'aliquota tra 22%, 10%, 5% e 4%.");
  }

  if (input.modalita === "aggiunta") {
    const iva = euro((input.importo * input.aliquota) / 100);
    const imponibile = euro(input.importo);
    return riuscito({
      modalita: input.modalita,
      aliquota: input.aliquota,
      imponibile,
      iva,
      totale: euro(imponibile + iva),
    });
  }

  const imponibile = euro(input.importo / (1 + input.aliquota / 100));
  const iva = euro(input.importo - imponibile);
  return riuscito({
    modalita: input.modalita,
    aliquota: input.aliquota,
    imponibile,
    iva,
    totale: euro(input.importo),
  });
}
