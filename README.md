# Rupiah SDR Observatory

**Interactive 155-Currency Spatial Telemetry & X̄ Control Chart Dashboard**

[![Live Dashboard](https://img.shields.io/badge/Live%20Dashboard-155%20Currencies%20%C2%B7%20vs%20IMF%20SDR-0EA5C6?style=flat-square&logo=githubpages&logoColor=F4FBFF)](https://muhamad-fadhli-alfarizi.github.io/rupiah-sdr-observatory/)
[![Publication](https://img.shields.io/badge/SNSA%20V%20(2026)-BIAStatistics%206(2)%20pp.%2063%E2%80%9370-14534B?style=flat-square)](https://biastatistics.statistics.unpad.ac.id/?journal=biastatistics-special-issue&page=article&op=view&path%5B%5D=365)
[![ISSN](https://img.shields.io/badge/ISSN-2087--2590%20%7C%202599--2546-C2742A?style=flat-square)](http://prosiding.snsa.statistics.unpad.ac.id)
[![License: MIT](https://img.shields.io/badge/License-MIT-5EEAD4?style=flat-square)](./LICENSE)

> **Live Interactive Dashboard:** [muhamad-fadhli-alfarizi.github.io/rupiah-sdr-observatory](https://muhamad-fadhli-alfarizi.github.io/rupiah-sdr-observatory/)
> Built to visualize and interactively stress-test *"Analisis Performa Rupiah Terhadap Mata Uang Global Menggunakan X̄ Control Chart"* (**Seminar Nasional Statistika Aktuaria V, 2026** · *BIAStatistics Special Issue*, Vol. 6 No. 2, pp. 63–70, Universitas Padjadjaran).

---

## Key Features

- **Interactive Orthographic Oceanic Globe (155 Currencies)**: High-DPI shaded ocean sphere powered by real `world-atlas` (`countries-50m.json`) coastlines with automatic `110m`/offline graticule fallback, animated geodesic arcs from Jakarta (`IDR`), pulsing beacons, hover tooltips, drag-to-rotate with inertia, zoom controls, and 4 layer modes (`Z-Score`, `2022–26`, `Top 10`, `SDR Core`).
- **Two-Stage X̄ Control Chart Suite**:
  - **Stage 1 (Internal, 61 Months)**: Monitors `IDR/SDR` from April 2021 to April 2026 against its own mean and standard deviation (`CL ≈ Rp 20,972`, `LCL ≈ Rp 18,750`, `UCL ≈ Rp 23,194` at `L = 2`), highlighting the **August 2022 peak strength** and **April 2026 UCL breach (`Rp 23,757.34/SDR`)**.
  - **Stage 2 (Cross-Country, 155 Currencies)**: Standardized Z-score control chart (`Z = (x − x̄)/s`) comparing Indonesia against 154 peer currencies, surfacing **Table 2's Top 10** currencies (`IRR`, `LYD`, `NPR`, `INR`, `BTN`, `PHP`, **`IDR #7`**, `PGK`, `MUR`, `HNL`).
- **Interactive `L = 2` vs `L = 3` Sensitivity Simulator (Paper Sec. 2.4)**: Click the **`IDR · Out of Control`** pill (or use the header toggle / slider in *Paper & Method*) to switch `L` dynamically from `2.0` to `3.0` (`99.7%`), demonstrating live how `L = 3` masks IDR's `+2.52σ` statistical breach.
- **2022–2026 Regime Progression Scrubber**: Play or step through how IDR shifted from **below CL (2022)** → **approaching CL (2023)** → **above CL (2024)** → **out of control above UCL (2025–2026)**.
- **Zero-Build Static Architecture**: Pure HTML, CSS, and modular ES JavaScript (`paper-data.js`, `globe.js`, `charts.js`, `app.js`) designed for instant GitHub Pages deployment and seamless iframe embedding.

---

## Verified Paper Findings at a Glance

| Metric | Paper Result |
| :--- | :--- |
| **Coverage & Period** | **155 global currencies** vs. **IMF SDR**, **61 months** (`Apr 2021 – Apr 2026`) |
| **Data Source** | End-of-month XE Currency Exchange Rate Tables (`from=XDR`) via Python |
| **Control Chart Width** | **`L = 2`** (noted as ~95% in abstract / 97.7% one-sided in Sec. III; exact 2-sided `95.45%`) |
| **Stage 1 Internal Peak** | **31 Aug 2022** — strongest IDR position, nearest to LCL |
| **Stage 1 Internal Breach** | **30 Apr 2026** — **`Rp 23,757.34 / SDR`** (exceeds UCL) |
| **Stage 2 Global Position** | **`Z = +2.51927`** (**Rank #7 / 155**, above UCL) |
| **May 2026 Macro Context** | `USD/IDR` hit **`Rp 17,800`** (surpassing 1998 AFC `~Rp 17,000`); BI-Rate held at **`4.75%`** (Spot, NDF, DNDF) |

### IMF SDR Basket Composition (Aug 2023)

| Currency | Weight |
| :--- | :---: |
| `USD` — US Dollar | **43.38%** |
| `EUR` — Euro | **29.31%** |
| `CNY` — Chinese Yuan Renminbi | **12.28%** |
| `JPY` — Japanese Yen | **7.59%** |
| `GBP` — British Pound Sterling | **7.44%** |

### Top 10 Currencies Above UCL (Exact Paper Table 2)

| Rank | Code | Country | Standardized Z-Score |
| :---: | :---: | :--- | :---: |
| 1 | `IRR` | Iran | **3.889050** |
| 2 | `LYD` | Libya | **3.151127** |
| 3 | `NPR` | Nepal | **2.888122** |
| 4 | `INR` | India* | **2.873633** |
| 5 | `BTN` | Bhutan* | **2.873633** |
| 6 | `PHP` | Philippines | **2.768033** |
| **7** | **`IDR`** | **Indonesia** | **2.519270** |
| 8 | `PGK` | Papua New Guinea | **2.174540** |
| 9 | `MUR` | Mauritius | **2.131590** |
| 10 | `HNL` | Honduras | **2.045349** |

*\*Note: In the published Table 2, the country labels for `INR` and `BTN` were swapped; both share the exact value `2.873633` because `BTN` is pegged 1:1 to `INR`. Corrected in the dashboard with an explicit note.*

---

## Data Transparency

Every value rendered in the dashboard is clearly tagged:
- **Exact Paper Values**: All metadata, 17 authors, SDR weights, 9 rows of **Table 1**, all 10 Z-scores of **Table 2**, macro figures, and 11 references are verbatim from the published PDF.
- **Digitized / Reconstructed Geometry**: Monthly observations between Dec 2021 and Mar 2026 are digitized to trace **Figure 1** accurately (`CL ≈ Rp 20,972`, `UCL ≈ Rp 23,194` at `L = 2`), and the 145 non-Table-2 currencies plus 2022–2025 cross-sections are deterministic reconstructions aligned with **Figures 2–6** and tagged transparently as `Reconstructed / Fig. 2–6`.

---

## Citation (17 Authors)

> Hidayat, Y., Fadani, R. I., Pradana, G. A., Immanuel, F. C., Alfarizi, M. F., Fitria, G., Doelah, N. J., Haq, A. S., Anwar, N. T. A., Nailah, S. Q., Amalia, N., Salwadifina, F., Mauludina, N. S., Manggala, M. F. A., Ghazy, B. S., Pratiwi, R. D., & Sejati, K. P. S. (2026). *Analisis Performa Rupiah Terhadap Mata Uang Global Menggunakan X̄ Control Chart*. Seminar Nasional Statistika Aktuaria V (2026), *BIAStatistics Special Issue*, 6(2), 63–70. ISSN 2087-2590 / e-ISSN 2599-2546. Departemen Statistika FMIPA, Universitas Padjadjaran.

## License

MIT © 2026 Muhamad Fadhli Alfarizi
