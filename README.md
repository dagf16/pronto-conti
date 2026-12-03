# Pronto Conti

Calcolatori pratici in italiano per stipendio netto, rata del mutuo, bollo auto, cedolare secca, TFR, IVA, consumi, IMU e interesse composto. Le regole usate sono quelle pubbliche del 2026, citate in ogni scheda. I conti girano nel browser: non c'è un server applicativo e non c'è un database.

Il nome, l'indirizzo canonico e l'interruttore della pubblicità stanno in un solo file, [`site.config.ts`](site.config.ts). `SITE_URL` e `SITE_BASE` si possono sovrascrivere con le variabili d'ambiente omonime: i default sono il dominio proprio sulla root.

```ts
export const SITE_URL = "https://prontoconti.com"; // oppure process.env.SITE_URL
export const SITE_BASE = "/"; // oppure process.env.SITE_BASE, per esempio /pronto-conti
export const ADS_ENABLED = false;
```

Canonici, Open Graph, sitemap e i link interni seguono quei due valori. Con `ADS_ENABLED` spento non viene stampato nessuno spazio pubblicitario e non parte nessun script di terzi.

## Comandi

```bash
npm install
npm test
npm run build
npm run preview
```

`npm test` esegue i controlli sui motori (IRPEF, INPS, addizionali, bollo, superbollo, cedolare, TFR, IVA, IMU, interesse composto).

`npm run build` produce il sito statico in `dist/`, con una cartella `index.html` per ogni pagina, `sitemap-index.xml` e `robots.txt`.

In locale, l'anteprima è su [http://127.0.0.1:43217](http://127.0.0.1:43217).

## Pubblicazione

Il progetto è un export statico. La cartella di output è `dist`.

Sul dominio proprio non serve impostare variabili: la build usa `SITE_BASE=/` e `SITE_URL=https://prontoconti.com`, e il sito risponde sulla root.

Su GitHub Pages il sito è servito sotto `/pronto-conti/`. Il workflow [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) parte su `main` e con `workflow_dispatch`, esegue `npm ci` e `npm run build` con `SITE_BASE=/pronto-conti` e `SITE_URL=https://dagf16.github.io`, poi pubblica `./dist`. L'indirizzo è [https://dagf16.github.io/pronto-conti/](https://dagf16.github.io/pronto-conti/).

## Avvertenza

I risultati sono stime informative. Non sono una consulenza fiscale, legale o finanziaria.
