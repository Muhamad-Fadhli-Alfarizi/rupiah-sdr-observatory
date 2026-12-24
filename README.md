# Rupiah. Observatory

Refined academic data-journal presentation of *"Analisis Performa Rupiah Terhadap Mata Uang Global Menggunakan X̄ Control Chart"* (**Seminar Nasional Statistika Aktuaria V, 2026**, Departemen Statistika FMIPA, Universitas Padjadjaran).

- **Live site:** https://muhamad-fadhli-alfarizi.github.io/rupiah-sdr-observatory/
- **Default language:** Bahasa Indonesia (ID) with full English (EN) toggle.
- **Data policy:** Exact paper values (`provenance: "paper"`) and digitized/reconstructed estimates (`provenance: "reconstructed"`) are always tagged separately in the UI, tables, and JSON files.

## Structure

```
index.html                  Single-scroll semantic HTML (9 sections, crawlable)
css/styles.css              Editorial light/dark design tokens, self-hosted fonts
js/main.js                  Bilingual i18n, filters, pagination, lazy JSON loader
js/charts.js                Lightweight SVG charts + SVG/PNG export
js/globe-optin.js           Desktop-only opt-in globe (loaded on click only)
data/meta.json              Metadata, SDR basket, macro context, glossary, refs
data/stage1_idr.json        61 monthly IDR/SDR points + control limits (L=1.5..3)
data/stage2_155.json        155 currencies Z-scores + Table 2 exact values
data/yearly_2022_2026.json  Annual regime progression (2022–2026)
scripts/build-data.mjs      Rebuilds /data/*.json from source constants
assets/fonts/               Self-hosted OFL .woff2 (Source Serif 4 & Inter)
assets/favicon.svg          Inline vector favicon
assets/og-card.svg          Social preview card
```

## Rebuild Data & Run Locally

```bash
node scripts/build-data.mjs
npx --yes serve .
```

To deploy to GitHub Pages, push directly to `main` (GitHub Pages serves `/` from `main`).

## License

MIT © 2026 Muhamad Fadhli Alfarizi
