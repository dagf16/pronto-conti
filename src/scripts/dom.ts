import { parseItalianNumber } from "../lib/format";

export function formField(form: HTMLFormElement, name: string): HTMLInputElement | HTMLSelectElement | null {
  const element = form.elements.namedItem(name);
  if (element instanceof HTMLInputElement || element instanceof HTMLSelectElement) return element;
  return null;
}

export function readNumber(form: HTMLFormElement, name: string): number | null {
  const element = formField(form, name);
  if (!element) return null;
  return parseItalianNumber(element.value);
}

export function readText(form: HTMLFormElement, name: string): string {
  return formField(form, name)?.value ?? "";
}

export function readChecked(form: HTMLFormElement, name: string): boolean {
  const element = formField(form, name);
  return element instanceof HTMLInputElement ? element.checked : false;
}

export function setText(id: string, value: string): void {
  const element = document.getElementById(id);
  if (element) element.textContent = value;
}

export function setHidden(id: string, hidden: boolean): void {
  const element = document.getElementById(id);
  if (element) element.hidden = hidden;
}

export function setMessage(id: string, message: string | null): void {
  const element = document.getElementById(id);
  if (!element) return;
  element.hidden = message == null;
  element.textContent = message ?? "";
}

export function bindCalculator(formId: string, run: (announce: boolean) => void): void {
  const form = document.querySelector<HTMLFormElement>(`#${formId}`);
  if (!form) return;
  form.addEventListener("input", () => run(false));
  form.addEventListener("change", () => run(true));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    run(true);
  });
  run(false);
}
