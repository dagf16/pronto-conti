import { describe, expect, it } from "vitest";
import { absoluteUrl, normalizeBase, withBase } from "../src/lib/paths";
import { canonicalUrl, publicUrl } from "../src/lib/seo";

describe("base path del sito", () => {
  it("normalizza SITE_BASE", () => {
    expect(normalizeBase(undefined)).toBe("/");
    expect(normalizeBase("")).toBe("/");
    expect(normalizeBase("/")).toBe("/");
    expect(normalizeBase("/pronto-conti")).toBe("/pronto-conti");
    expect(normalizeBase("/pronto-conti/")).toBe("/pronto-conti");
    expect(normalizeBase("pronto-conti")).toBe("/pronto-conti");
  });

  it("prefissa i link interni e lascia invariati ancore e URL esterni", () => {
    expect(withBase("/", "/")).toBe("/");
    expect(withBase("/privacy-policy/", "/")).toBe("/privacy-policy/");
    expect(withBase("/favicon.svg", "/")).toBe("/favicon.svg");
    expect(withBase("/", "/pronto-conti")).toBe("/pronto-conti/");
    expect(withBase("/chi-siamo/", "/pronto-conti/")).toBe("/pronto-conti/chi-siamo/");
    expect(withBase("/stipendio-netto/", "/pronto-conti")).toBe("/pronto-conti/stipendio-netto/");
    expect(withBase("/favicon.svg", "/pronto-conti")).toBe("/pronto-conti/favicon.svg");
    expect(withBase("#contenuto", "/pronto-conti")).toBe("#contenuto");
    expect(withBase("https://www.garanteprivacy.it/", "/pronto-conti")).toBe("https://www.garanteprivacy.it/");
  });

  it("compone canonici e asset con origine e base", () => {
    expect(canonicalUrl("/")).toBe("https://prontoconti.com/");
    expect(canonicalUrl("/iva/")).toBe("https://prontoconti.com/iva/");
    expect(canonicalUrl("/privacy-policy/", "/pronto-conti")).toBe("https://prontoconti.com/pronto-conti/privacy-policy/");
    expect(publicUrl("/favicon.svg", "/")).toBe("https://prontoconti.com/favicon.svg");
    expect(absoluteUrl("https://dagf16.github.io", "/", "/pronto-conti")).toBe("https://dagf16.github.io/pronto-conti/");
    expect(absoluteUrl("https://dagf16.github.io", "/favicon.svg", "/pronto-conti")).toBe(
      "https://dagf16.github.io/pronto-conti/favicon.svg",
    );
    expect(absoluteUrl("https://dagf16.github.io", "/sitemap-index.xml", "/pronto-conti")).toBe(
      "https://dagf16.github.io/pronto-conti/sitemap-index.xml",
    );
  });
});
