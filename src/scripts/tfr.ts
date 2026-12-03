import { formatEuro, formatNumber, formatPercent } from "../lib/format";
import { calcolaTfr, type TfrAnno } from "../lib/tfr";
import { bindCalculator, readNumber, setMessage, setText } from "./dom";

function cell(text: string, header = false): HTMLTableCellElement {
  const node = document.createElement(header ? "th" : "td");
  node.textContent = text;
  return node;
}

function fillAnni(anni: TfrAnno[]): void {
  const body = document.querySelector("#tfr-anni tbody");
  if (!body) return;
  body.replaceChildren();
  anni.forEach((anno) => {
    const row = document.createElement("tr");
    [
      String(anno.anno),
      formatEuro(anno.accantonamento),
      formatEuro(anno.rivalutazioneLorda),
      formatEuro(anno.impostaSostitutiva),
      formatEuro(anno.fondo),
    ].forEach((value) => row.append(cell(value)));
    body.append(row);
  });
}

export function initTfr(): void {
  bindCalculator("calc-tfr", (announce) => {
    const form = document.querySelector<HTMLFormElement>("#calc-tfr");
    if (!form) return;
    const retribuzione = readNumber(form, "retribuzione");
    const anni = readNumber(form, "anni");
    const foi = readNumber(form, "foi");
    if (retribuzione == null || anni == null || foi == null) {
      setMessage("calc-error", "Controlla retribuzione, anni e variazione FOI.");
      return;
    }
    const esito = calcolaTfr({ retribuzione, anni, foiPercent: foi });
    if (!esito.ok) {
      setMessage("calc-error", esito.errore);
      return;
    }
    setMessage("calc-error", null);
    const valore = esito.valore;
    setText("out-fondo", formatEuro(valore.fondoFinale));
    setText("out-netto", formatEuro(valore.nettoStimato));
    setText("out-accantonamento", formatEuro(valore.accantonamentoAnnuo));
    setText("out-quota", formatEuro(valore.quotaLorda));
    setText("out-contributo", formatEuro(valore.contributoIvs));
    setText("out-rivalutazione", formatEuro(valore.rivalutazioneLordaTotale));
    setText("out-sostitutiva", formatEuro(valore.impostaSostitutivaTotale));
    setText("out-base", formatEuro(valore.baseSeparata));
    setText("out-riferimento", formatEuro(valore.redditoRiferimento));
    setText("out-aliquota", formatPercent(valore.aliquotaMedia * 100, 2));
    setText("out-separata", formatEuro(valore.impostaSeparata));
    setText("out-coefficiente", formatNumber(valore.coefficiente * 100, 3));
    fillAnni(valore.dettaglio);
    if (announce) setText("live-status", `TFR stimato a fine periodo ${formatEuro(valore.fondoFinale)}.`);
  });
}
