import { calcolaElettrodomestico, calcolaViaggio, PRESET_CARBURANTE, type Carburante } from "../lib/consumi";
import { formatEuro, formatNumber } from "../lib/format";
import { bindCalculator, readNumber, setMessage, setText } from "./dom";

function selectTab(name: "viaggio" | "casa"): void {
  const viaggio = name === "viaggio";
  document.getElementById("tab-viaggio")?.setAttribute("aria-selected", viaggio ? "true" : "false");
  document.getElementById("tab-casa")?.setAttribute("aria-selected", viaggio ? "false" : "true");
  document.getElementById("tab-viaggio")?.setAttribute("tabindex", viaggio ? "0" : "-1");
  document.getElementById("tab-casa")?.setAttribute("tabindex", viaggio ? "-1" : "0");
  const panelViaggio = document.getElementById("panel-viaggio");
  const panelCasa = document.getElementById("panel-casa");
  const resultViaggio = document.getElementById("result-viaggio");
  const resultCasa = document.getElementById("result-casa");
  if (panelViaggio) panelViaggio.hidden = !viaggio;
  if (panelCasa) panelCasa.hidden = viaggio;
  if (resultViaggio) resultViaggio.hidden = !viaggio;
  if (resultCasa) resultCasa.hidden = viaggio;
}

export function initConsumi(): void {
  const tabs = [document.getElementById("tab-viaggio"), document.getElementById("tab-casa")];
  tabs.forEach((tab) => {
    tab?.addEventListener("click", () => selectTab(tab.id === "tab-viaggio" ? "viaggio" : "casa"));
    tab?.addEventListener("keydown", (event) => {
      if (!(event instanceof KeyboardEvent)) return;
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      const next = tab.id === "tab-viaggio" ? "casa" : "viaggio";
      selectTab(next);
      document.getElementById(next === "casa" ? "tab-casa" : "tab-viaggio")?.focus();
    });
  });

  document.querySelectorAll<HTMLButtonElement>("[data-fuel]").forEach((button) => {
    button.addEventListener("click", () => {
      const fuel = button.dataset.fuel as Carburante;
      const preset = PRESET_CARBURANTE[fuel];
      const form = document.querySelector<HTMLFormElement>("#calc-viaggio");
      if (!form || !preset) return;
      const consumo = form.elements.namedItem("consumo");
      const prezzo = form.elements.namedItem("prezzo");
      if (consumo instanceof HTMLInputElement) consumo.value = formatNumber(preset.consumo, preset.consumo % 1 === 0 ? 0 : 1);
      if (prezzo instanceof HTMLInputElement) prezzo.value = formatNumber(preset.prezzo, 2);
      setText("fuel-hint", preset.hint);
      setText("fuel-unita", preset.unita);
      document.querySelectorAll<HTMLButtonElement>("[data-fuel]").forEach((item) => {
        item.setAttribute("aria-pressed", item === button ? "true" : "false");
      });
      form.dispatchEvent(new Event("input", { bubbles: true }));
    });
  });

  document.querySelectorAll<HTMLButtonElement>("[data-watt]").forEach((button) => {
    button.addEventListener("click", () => {
      const form = document.querySelector<HTMLFormElement>("#calc-casa");
      if (!form) return;
      const watt = form.elements.namedItem("watt");
      const ore = form.elements.namedItem("ore");
      if (watt instanceof HTMLInputElement && button.dataset.watt) watt.value = button.dataset.watt;
      if (ore instanceof HTMLInputElement && button.dataset.ore) ore.value = button.dataset.ore.replace(".", ",");
      form.dispatchEvent(new Event("input", { bubbles: true }));
    });
  });

  bindCalculator("calc-viaggio", (announce) => {
    const form = document.querySelector<HTMLFormElement>("#calc-viaggio");
    if (!form) return;
    const km = readNumber(form, "km");
    const consumo = readNumber(form, "consumo");
    const prezzo = readNumber(form, "prezzo");
    const extra = readNumber(form, "extra");
    if (km == null || consumo == null || prezzo == null || extra == null) {
      setMessage("viaggio-error", "Controlla chilometri, consumo e prezzo.");
      return;
    }
    const esito = calcolaViaggio({ km, consumo, prezzo, extra });
    if (!esito.ok) {
      setMessage("viaggio-error", esito.errore);
      return;
    }
    setMessage("viaggio-error", null);
    const unita = document.getElementById("fuel-unita")?.textContent ?? "unità";
    setText("out-unita", `${formatNumber(esito.valore.unita, 2)} ${unita}`);
    setText("out-energia", formatEuro(esito.valore.costoEnergia));
    setText("out-extra", formatEuro(esito.valore.extra));
    setText("out-viaggio", formatEuro(esito.valore.totale));
    setText("out-km", `${formatNumber(esito.valore.alKm, 3)} €`);
    if (announce) setText("live-status", `Costo del viaggio ${formatEuro(esito.valore.totale)}.`);
  });

  bindCalculator("calc-casa", (announce) => {
    const form = document.querySelector<HTMLFormElement>("#calc-casa");
    if (!form) return;
    const watt = readNumber(form, "watt");
    const ore = readNumber(form, "ore");
    const giorni = readNumber(form, "giorni");
    const prezzo = readNumber(form, "prezzoKwh");
    if (watt == null || ore == null || giorni == null || prezzo == null) {
      setMessage("casa-error", "Controlla potenza, ore, giorni e prezzo al kWh.");
      return;
    }
    const esito = calcolaElettrodomestico({ watt, oreAlGiorno: ore, giorni, prezzoKwh: prezzo });
    if (!esito.ok) {
      setMessage("casa-error", esito.errore);
      return;
    }
    setMessage("casa-error", null);
    setText("out-kwh", `${formatNumber(esito.valore.kwh, 2)} kWh`);
    setText("out-costo-casa", formatEuro(esito.valore.costo));
    setText("out-giorno", `${formatNumber(esito.valore.costoGiorno, 2)} €`);
    if (announce) setText("live-status", `Costo nel periodo ${formatEuro(esito.valore.costo)}.`);
  });
}
