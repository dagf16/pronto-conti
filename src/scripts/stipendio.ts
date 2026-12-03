import { formatEuro, formatPercent } from "../lib/format";
import { calcolaStipendio, type StipendioInput } from "../lib/stipendio";
import { bindCalculator, readChecked, readNumber, readText, setMessage, setText } from "./dom";

export function initStipendio(): void {
  bindCalculator("calc-stipendio", (announce) => {
    const form = document.querySelector<HTMLFormElement>("#calc-stipendio");
    if (!form) return;
    const ral = readNumber(form, "ral");
    const mensilita = Number(readText(form, "mensilita"));
    const aliquotaComunale = readNumber(form, "comunale");
    const soglia = readNumber(form, "soglia");
    const aliquota = readText(form, "aliquota") === "maggiorata" ? "maggiorata" : "ordinaria";
    if (
      ral == null ||
      aliquotaComunale == null ||
      soglia == null ||
      (mensilita !== 12 && mensilita !== 13 && mensilita !== 14)
    ) {
      setMessage("calc-error", "Controlla i numeri: usa le cifre, la virgola per i decimali e il punto per le migliaia.");
      return;
    }
    const input: StipendioInput = {
      ral,
      mensilita,
      aliquota,
      applicaMassimale: readChecked(form, "massimale"),
      regioneId: readText(form, "regione"),
      aliquotaComunale,
      sogliaEsenzioneComunale: soglia,
    };
    const esito = calcolaStipendio(input);
    if (!esito.ok) {
      setMessage("calc-error", esito.errore);
      return;
    }
    setMessage("calc-error", null);
    const valore = esito.valore;
    setText("out-netto", formatEuro(valore.nettoAnnuo));
    setText("out-mensile", formatEuro(valore.nettoMensile));
    setText("out-lordo-mensile", formatEuro(valore.lordoMensile));
    setText("out-inps", formatEuro(valore.inpsTotale));
    setText("out-reddito", formatEuro(valore.reddito));
    setText("out-irpef-lorda", formatEuro(valore.irpefLorda));
    setText("out-art13", formatEuro(valore.detrazioneArt13));
    setText("out-cuneo-det", formatEuro(valore.detrazioneCuneo));
    setText("out-irpef", formatEuro(valore.irpefNetta));
    setText("out-regionale", formatEuro(valore.addizionaleRegionale));
    setText("out-comunale", formatEuro(valore.addizionaleComunale));
    setText("out-ti", formatEuro(valore.trattamentoIntegrativo));
    setText("out-somma", formatEuro(valore.sommaCuneo));
    setText("out-pressione", formatPercent(valore.pressione * 100, 1));
    setText("out-regione-nota", `${valore.regioneNome}. ${valore.regioneNota}`);
    setText("out-mensilita-label", `Netto medio su ${valore.mensilita} mensilità`);
    if (announce) setText("live-status", `Netto annuo stimato ${formatEuro(valore.nettoAnnuo)}.`);
  });
}
