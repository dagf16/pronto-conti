export function initSearch(): void {
  const input = document.querySelector<HTMLInputElement>("#cerca");
  const empty = document.querySelector<HTMLElement>("#cerca-vuoto");
  if (!input) return;
  const apply = () => {
    const query = input.value.trim().toLowerCase();
    let visible = 0;
    document.querySelectorAll<HTMLElement>("[data-calculator]").forEach((card) => {
      const show = query === "" || (card.dataset.calculator ?? "").toLowerCase().includes(query);
      card.hidden = !show;
      if (show) visible += 1;
    });
    document.querySelectorAll<HTMLElement>("[data-category]").forEach((section) => {
      section.hidden = section.querySelector("[data-calculator]:not([hidden])") == null;
    });
    if (empty) empty.hidden = visible !== 0;
  };
  input.addEventListener("input", apply);
}
