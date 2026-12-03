import { formatEuro, formatNumber } from "../lib/format";
import { calcolaImu } from "../lib/imu";
import { bindCalculator, readChecked, readNumber, readText, setHidden, setMessage, setText } from "./dom";

export function initImu(): void {
  const form = document.querySelector<HTMLFormElement>("#calc-imu");
  const aliquota = form?.elements.namedItem("aliquota");
  const primaCasa = form?.elements.namedItem("primaCasa");
  const categoria = form?.elements.namedItem("categoria");
  const syncAliquota = () => {
    if (!(aliquota instanceof HTMLInputElement) || !(primaCasa instanceof HTMLInputElement) || !(categoria instanceof HTMLSelectElement)) return;
    if (aliquota.dataset.touched === "true") return;
    const lusso = ["A/1", "A/8", "A/9"].includes(categoria.value);
    aliquota.value = primaCasa.checked && lusso ? "0,50" : "0,86";
  };
  aliquota?.addEventListener("input", () => {
    if (aliquota instanceof HTMLInputElement) aliquota.dataset.touched = "true";
  });
  primaCasa?.addEventListener("change", syncAliquota);
  categoria?.addEventListener("change", syncAliquota);

  bindCalculator("calc-imu", (announce) => {
    if (!form) return;
    const rendita = readNumber(form, "rendita");
    const rate = readNumber(form, "aliquota");
    const mesi = readNumber(form, "mesi");
    const quota = readNumber(form, "quota");
    if (rendita == null || rate == null || mesi == null || quota == null) {
      setMessage("calc-error", "Controlla rendita, aliquota, mesi e quota.");
      return;
    }
    const esito = calcolaImu({
      rendita,
      categoriaId: readText(form, "categoria"),
      primaCasa: readChecked(form, "primaCasa"),
      aliquota: rate,
      mesi,
      quota,
    });
    if (!esito.ok) {
      setMessage("calc-error", esito.errore);
      return;
    }
    setMessage("calc-error", null);
    const valore = esito.valore;
    setText("out-imposta", formatEuro(valore.imposta));
    setText("out-base", formatEuro(valore.base));
    setText("out-rendita", formatEuro(valore.renditaRivalutata));
    setText("out-moltiplicatore", formatNumber(valore.moltiplicatore, 0));
    setText("out-lorda", formatEuro(valore.impostaLorda));
    setText("out-detrazione", formatEuro(valore.detrazione));
    setText("out-motivo", valore.motivo);
    setText("out-categoria", valore.categoria);
    const mostraStato = valore.quotaStato != null && valore.quotaComune != null;
    setHidden("riga-stato", !mostraStato);
    setHidden("riga-comune", !mostraStato);
    if (valore.quotaStato != null) setText("out-stato", formatEuro(valore.quotaStato));
    if (valore.quotaComune != null) setText("out-comune", formatEuro(valore.quotaComune));
    if (announce) setText("live-status", valore.esente ? "IMU non dovuta per questa abitazione principale." : `IMU stimata ${formatEuro(valore.imposta)}.`);
  });
}
