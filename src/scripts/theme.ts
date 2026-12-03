const STORAGE_KEY = "prontoconti-tema";

function currentTheme(): "light" | "dark" {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

export function initThemeToggle(): void {
  const button = document.querySelector<HTMLButtonElement>("#theme-toggle");
  if (!button) return;
  const label = button.querySelector("#theme-label");
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');

  const sync = () => {
    const theme = currentTheme();
    button.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
    if (label) label.textContent = theme === "dark" ? "Attiva il tema chiaro" : "Attiva il tema scuro";
    if (meta) meta.content = theme === "dark" ? "#16130f" : "#f3eee4";
  };

  sync();
  button.addEventListener("click", () => {
    const next = currentTheme() === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    document.documentElement.style.colorScheme = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* la preferenza resta solo per questa pagina */
    }
    sync();
  });
}
