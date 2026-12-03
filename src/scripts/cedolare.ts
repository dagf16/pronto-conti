import { calcolaCedolare, type TipoCedolare } from "../lib/cedolare";
import { formatEuro, formatPercent } from "../lib/format";
import { bindCalculator, readNumber, readText, setHidden, setMessage, setText } from "./dom";

export function initCedolare(): void {
  const form = document.querySelector<HTMLFormElement>("#calc-cedolare");
  const syncTipo = () => {
    setHidden("blocco-breve", readText(form ?? document.createElement("form"), "tipo") !== "breve");
  };
  form?.querySelectorAll<HTMLInputElement>('input[name="tipo"]').forEach((input) => {
    input.addEventListener("change", syncTipo);
  });
  syncTipo();

  bindCalculator("calc-cedolare", (announce) => {
    if (!form) return;
    const canone = readNumber(form, "canone");
    const tipo = readText(form, "tipo") as TipoCedolare;
    const immobile = Number(readText(form, "immobile"));
    if (canone == null || (immobile !== 1 && immobile !== 2 && immobile !== 3)) {
      setMessage("calc-error", "Controlla il canone annuo.");
      return;
    }
    const esito = calcolaCedolare({ canone, tipo, immobileBreve: immobile });
    if (!esito.ok) {
      setMessage("calc-error", esito.errore);
      return;
    }
    setMessage("calc-error", null);
    const valore = esito.valore;
    setHidden("avviso-impresa", !valore.presunzioneImpresa);
    setHidden("risultati-imposta", valore.presunzioneImpresa);
    setText("out-etichetta", valore.etichetta);
    if (valore.imposta != null && valore.netto != null && valore.aliquota != null) {
      setText("out-imposta", formatEuro(valore.imposta));
      setText("out-netto", formatEuro(valore.netto));
      setText("out-aliquota", formatPercent(valore.aliquota * 100, 0));
      if (announce) setText("live-status", `Cedolare stimata ${formatEuro(valore.imposta)}.`);
    } else if (announce) {
      setText("live-status", "Oltre due immobili in locazione breve la cedolare non si applica.");
    }
  });
}
