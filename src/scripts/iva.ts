import { formatEuro } from "../lib/format";
import { calcolaIva, type AliquotaIva, type ModalitaIva } from "../lib/iva";
import { bindCalculator, readNumber, readText, setMessage, setText } from "./dom";

export function initIva(): void {
  bindCalculator("calc-iva", (announce) => {
    const form = document.querySelector<HTMLFormElement>("#calc-iva");
    if (!form) return;
    const importo = readNumber(form, "importo");
    const aliquota = Number(readText(form, "aliquota"));
    const modalita = readText(form, "modalita") as ModalitaIva;
    if (importo == null) {
      setMessage("calc-error", "Inserisci l'importo.");
      return;
    }
    const esito = calcolaIva({ importo, aliquota: aliquota as AliquotaIva, modalita });
    if (!esito.ok) {
      setMessage("calc-error", esito.errore);
      return;
    }
    setMessage("calc-error", null);
    setText("out-imponibile", formatEuro(esito.valore.imponibile));
    setText("out-iva", formatEuro(esito.valore.iva));
    setText("out-iva-riga", formatEuro(esito.valore.iva));
    setText("out-totale", formatEuro(esito.valore.totale));
    setText("out-modo", modalita === "aggiunta" ? "IVA aggiunta all'imponibile" : "IVA scorporata dal totale");
    if (announce) setText("live-status", `IVA ${formatEuro(esito.valore.iva)}, totale ${formatEuro(esito.valore.totale)}.`);
  });
}
