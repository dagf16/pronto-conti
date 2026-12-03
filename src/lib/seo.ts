import { SITE_NAME, SITE_URL } from "../../site.config";
import type { Faq } from "../content/catalog";
import { absoluteUrl } from "./paths";

export function canonicalUrl(path: string, base?: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  const slashed = normalized.endsWith("/") ? normalized : `${normalized}/`;
  return absoluteUrl(SITE_URL, slashed, base);
}

/** URL assoluto di un file pubblico, senza forzare lo slash finale. */
export function publicUrl(path: string, base?: string): string {
  return absoluteUrl(SITE_URL, path, base);
}

export function calculatorJsonLd(input: {
  title: string;
  description: string;
  path: string;
  faqs: readonly Faq[];
}) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: input.title,
        description: input.description,
        url: canonicalUrl(input.path),
        applicationCategory: "FinanceApplication",
        operatingSystem: "Any",
        inLanguage: "it-IT",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
        provider: { "@type": "Organization", name: SITE_NAME, url: canonicalUrl("/") },
      },
      {
        "@type": "FAQPage",
        mainEntity: input.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: { "@type": "Answer", text: faq.a },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: canonicalUrl("/") },
          { "@type": "ListItem", position: 2, name: input.title, item: canonicalUrl(input.path) },
        ],
      },
    ],
  };
}
