/**
 * Percorsi pubblici del sito.
 * `SITE_BASE` (e, in build, `import.meta.env.BASE_URL`) vale `/` sul dominio proprio
 * e `/pronto-conti` su GitHub Pages.
 */

export function readEnv(name: string): string | undefined {
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  const value = proc?.env?.[name]?.trim();
  return value ? value : undefined;
}

/** `/`, stringa vuota o assente restano `/`. Gli altri path hanno lo slash iniziale e non quello finale. */
export function normalizeBase(value: string | undefined | null): string {
  const trimmed = (value ?? "").trim();
  if (trimmed === "" || trimmed === "/") return "/";
  const withLeading = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLeading.length > 1 && withLeading.endsWith("/") ? withLeading.slice(0, -1) : withLeading;
}

function runtimeBase(): string {
  const fromVite = typeof import.meta !== "undefined" ? import.meta.env?.BASE_URL : undefined;
  if (fromVite) return fromVite;
  return readEnv("SITE_BASE") ?? "/";
}

/** Prefisso con slash finale, pronto da concatenare. Esempi: `/`, `/pronto-conti/`. */
export function basePrefix(explicit?: string): string {
  const normalized = normalizeBase(explicit !== undefined ? explicit : runtimeBase());
  return normalized === "/" ? "/" : `${normalized}/`;
}

/**
 * Applica il base path a un percorso interno.
 * Gli URL assoluti, i protocol-relative e le ancore restano invariati.
 */
export function withBase(path: string, base?: string): string {
  if (path.startsWith("#") || path.startsWith("//") || /^[a-z][a-z0-9+.-]*:/i.test(path)) return path;
  const prefix = basePrefix(base);
  const suffix = path.startsWith("/") ? path.slice(1) : path;
  if (prefix === "/") return `/${suffix}`;
  return `${prefix}${suffix}`;
}

export function absoluteUrl(origin: string, path: string, base?: string): string {
  return `${origin.replace(/\/+$/, "")}${withBase(path, base)}`;
}
