import { formatEuro, formatNumber, formatPercent } from "../lib/format";
import { calcolaMutuo, type RataAnno } from "../lib/mutuo";
import { bindCalculator, readNumber, setMessage, setText } from "./dom";

function cell(text: string, header = false): HTMLTableCellElement {
  const node = document.createElement(header ? "th" : "td");
  node.textContent = text;
  return node;
}

function fillPiano(anni: RataAnno[]): void {
  const root = document.getElementById("piano");
  if (!root) return;
  root.replaceChildren();
  anni.forEach((anno, index) => {
    const details = document.createElement("details");
    details.className = "year";
    if (index === 0) details.open = true;
    const summary = document.createElement("summary");
    summary.append(`Anno ${anno.anno}`);
    const meta = document.createElement("span");
    meta.textContent = `Interessi ${formatEuro(anno.interessi)} · Capitale ${formatEuro(anno.capitale)} · Residuo ${formatEuro(anno.residuo)}`;
    summary.append(meta);
    details.append(summary);
    const wrap = document.createElement("div");
    wrap.className = "table-wrap";
    const table = document.createElement("table");
    const caption = document.createElement("caption");
    caption.className = "sr-only";
    caption.textContent = `Rate dell'anno ${anno.anno}`;
    table.append(caption);
    const head = document.createElement("thead");
    const headRow = document.createElement("tr");
    ["Mese", "Rata", "Interessi", "Capitale", "Residuo"].forEach((label) => headRow.append(cell(label, true)));
    head.append(headRow);
    table.append(head);
    const body = document.createElement("tbody");
    anno.mesi.forEach((mese) => {
      const row = document.createElement("tr");
      [String(mese.numero), formatEuro(mese.rata), formatEuro(mese.interessi), formatEuro(mese.capitale), formatEuro(mese.residuo)].forEach(
        (value) => row.append(cell(value)),
      );
      body.append(row);
    });
    table.append(body);
    wrap.append(table);
    details.append(wrap);
    root.append(details);
  });
}

export function initMutuo(): void {
  bindCalculator("calc-mutuo", (announce) => {
    const form = document.querySelector<HTMLFormElement>("#calc-mutuo");
    if (!form) return;
    const capitale = readNumber(form, "capitale");
    const tan = readNumber(form, "tan");
    const anni = readNumber(form, "anni");
    if (capitale == null || tan == null || anni == null) {
      setMessage("calc-error", "Controlla importo, TAN e durata.");
      return;
    }
    const esito = calcolaMutuo({ capitale, tanPercent: tan, anni });
    if (!esito.ok) {
      setMessage("calc-error", esito.errore);
      return;
    }
    setMessage("calc-error", null);
    const valore = esito.valore;
    setText("out-rata", formatEuro(valore.rata));
    setText("out-interessi", formatEuro(valore.interessiTotali));
    setText("out-totale", formatEuro(valore.costoTotale));
    setText("out-rate", formatNumber(valore.numeroRate, 0));
    setText("out-tasso", `${formatPercent(valore.tanPercent, 2)} all'anno, ${formatPercent(valore.tassoMensile * 100, 3)} al mese`);
    fillPiano(valore.anniPiano);
    if (announce) setText("live-status", `Rata mensile stimata ${formatEuro(valore.rata)}.`);
  });
}
