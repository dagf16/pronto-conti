import { calcolaBollo, type ClasseEuro } from "../lib/bollo";
import { formatEuro, formatNumber } from "../lib/format";
import { bindCalculator, readNumber, readText, setHidden, setMessage, setText } from "./dom";

export function initBollo(): void {
  bindCalculator("calc-bollo", (announce) => {
    const form = document.querySelector<HTMLFormElement>("#calc-bollo");
    if (!form) return;
    const kw = readNumber(form, "kw");
    const classe = Number(readText(form, "classe"));
    const annoCostruzione = readNumber(form, "annoCostruzione");
    const annoPagamento = readNumber(form, "annoPagamento");
    if (kw == null || annoCostruzione == null || annoPagamento == null || !Number.isInteger(classe)) {
      setMessage("calc-error", "Controlla potenza, classe Euro e anni.");
      return;
    }
    const esito = calcolaBollo({
      kw,
      classe: classe as ClasseEuro,
      regioneId: readText(form, "regione"),
      annoCostruzione,
      annoPagamento,
    });
    if (!esito.ok) {
      setMessage("calc-error", esito.errore);
      return;
    }
    setMessage("calc-error", null);
    const valore = esito.valore;
    setText("out-bollo", formatEuro(valore.bollo));
    setText("out-super", formatEuro(valore.superbollo.importo));
    setText("out-totale", formatEuro(valore.totale));
    setText("out-kw", formatNumber(valore.kw, 0));
    setText("out-tariffe", `${formatNumber(valore.tariffaBassa, 2)} €/kW fino a 100, ${formatNumber(valore.tariffaAlta, 2)} €/kW oltre`);
    setText("out-super-desc", valore.superbollo.descrizione);
    setText("out-nota", valore.nota);
    setHidden("out-non-tabellata", valore.tabellata);
    if (announce) setText("live-status", `Bollo stimato ${formatEuro(valore.bollo)}, superbollo ${formatEuro(valore.superbollo.importo)}.`);
  });
}
