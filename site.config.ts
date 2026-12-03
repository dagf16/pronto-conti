/**
 * Configurazione centrale di Pronto Conti.
 * `SITE_URL` e `SITE_BASE` arrivano dall'ambiente, con default per il dominio proprio.
 * Su GitHub Pages la build imposta `SITE_BASE=/pronto-conti` e `SITE_URL=https://dagf16.github.io`.
 */
import { normalizeBase, readEnv } from "./src/lib/paths.ts";

export const SITE_NAME = "Pronto Conti";
export const SITE_URL = (readEnv("SITE_URL") ?? "https://prontoconti.com").replace(/\/+$/, "");
export const SITE_BASE = normalizeBase(readEnv("SITE_BASE"));
export const SITE_LOCALE = "it-IT";
export const SITE_DESCRIPTION =
  "Calcolatori pratici per stipendio, mutuo, bollo, affitto, IMU e risparmio. Regole italiane del 2026, spiegate in modo semplice.";

/** Nessuna pubblicità reale: gli slot restano spenti finché questo flag non diventa true, e comunque solo dopo consenso. */
export const ADS_ENABLED = false;

export const SITE_UPDATED = "2026-12-03";
