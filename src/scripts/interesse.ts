import { formatEuro, formatPercent } from "../lib/format";
import {
  calcolaInteresse,
  graficoCrescita,
  type Capitalizzazione,
  type FrequenzaVersamento,
  type InteresseAnno,
  type StimaFiscale,
} from "../lib/interesse";
import { bindCalculator, readNumber, readText, setMessage, setText } from "./dom";

function cell(text: string): HTMLTableCellElement {
  const node = document.createElement("td");
  node.textContent = text;
  return node;
}

function fillAnni(anni: InteresseAnno[]): void {
  const body = document.querySelector("#crescita tbody");
  if (!body) return;
  body.replaceChildren();
  anni.forEach((anno) => {
    const row = document.createElement("tr");
    [String(anno.anno), formatEuro(anno.versamenti), formatEuro(anno.interessi), formatEuro(anno.versatoCumulato), formatEuro(anno.valore)].forEach(
      (value) => row.append(cell(value)),
    );
    body.append(row);
  });
}

export function initInteresse(): void {
  bindCalculator("calc-interesse", (announce) => {
    const form = document.querySelector<HTMLFormElement>("#calc-interesse");
    if (!form) return;
    const capitale = readNumber(form, "capitale");
    const versamento = readNumber(form, "versamento");
    const rendimento = readNumber(form, "rendimento");
    const anni = readNumber(form, "anni");
    if (capitale == null || versamento == null || rendimento == null || anni == null) {
      setMessage("calc-error", "Controlla capitale, versamento, rendimento e durata.");
      return;
    }
    const esito = calcolaInteresse({
      capitale,
      versamento,
      rendimento,
      anni,
      frequenza: readText(form, "frequenza") as FrequenzaVersamento,
      capitalizzazione: readText(form, "capitalizzazione") as Capitalizzazione,
      imposta: readText(form, "imposta") as StimaFiscale,
    });
    if (!esito.ok) {
      setMessage("calc-error", esito.errore);
      return;
    }
    setMessage("calc-error", null);
    const valore = esito.valore;
    setText("out-finale", formatEuro(valore.valoreFinale));
    setText("out-netto", formatEuro(valore.valoreNetto));
    setText("out-versato", formatEuro(valore.versato));
    setText("out-interessi", formatEuro(valore.interessiLordi));
    setText("out-imposta", formatEuro(valore.imposta));
    setText("out-aliquota", valore.aliquotaImposta === 0 ? "Nessuna stima fiscale" : formatPercent(valore.aliquotaImposta * 100, 1));
    const grafico = document.getElementById("grafico");
    if (grafico) grafico.innerHTML = graficoCrescita(valore.anni.map((anno) => anno.valore));
    fillAnni(valore.anni);
    if (announce) setText("live-status", `Valore finale stimato ${formatEuro(valore.valoreFinale)}.`);
  });
}
