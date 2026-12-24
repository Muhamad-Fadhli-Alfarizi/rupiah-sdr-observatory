/**
 * Bilingual ID / EN switcher for the restored Rupiah SDR Observatory dashboard.
 * Changes text only — preserves the exact visual layout, globe, charts, and motion.
 */

const EXACT_MAP_ID = {
  // Navigation rail
  'Overview': 'Ringkasan',
  'Global Globe': 'Globe Global',
  'IDR Timeline': 'Linimasa IDR',
  '155-FX Z-Score': 'Z-Score 155 FX',
  'Yearly 2022–26': 'Tahunan 2022–26',
  'Paper & Method': 'Makalah & Metode',
  // Overview cards & controls
  'SDR & Control Mix': 'Komposisi SDR & Kendali',
  'IMF basket weights (Aug 2023)': 'Bobot keranjang IMF (Agu 2023)',
  'Control Trajectory': 'Tren Kendali',
  'Exact Table 2 standardized Z-scores vs UCL': 'Z-score terstandarisasi Tabel 2 vs UCL',
  'IDR annual Z-score progression (2022–2026)': 'Perkembangan Z-score tahunan IDR (2022–2026)',
  'Latest 12 months IDR/SDR (ends Apr 2026)': '12 bulan terakhir IDR/SDR (hingga Apr 2026)',
  'Top 10 > UCL': '10 Teratas > UCL',
  '2022–26 IDR': 'IDR 2022–26',
  'Last 12 Mo': '12 Bln Terakhir',
  'Study Overview': 'Ringkasan Studi',
  'Apr 2021 – Apr 2026 · 61 months': 'Apr 2021 – Apr 2026 · 61 bulan',
  'IDR Regime · 2022–2026': 'Rezim IDR · 2022–2026',
  'Confidence': 'Keyakinan',
  'Key Paper Findings': 'Temuan Utama Paper',
  'View paper': 'Lihat makalah',
  'Peak IDR Strength Near LCL': 'Puncak Penguatan IDR Dekat LCL',
  'IDR reached its strongest 5-year position against SDR on 31 Aug 2022 before weakening continuously.': 'IDR mencapai posisi terkuat 5 tahun terhadap SDR pada 31 Agu 2022 sebelum melemah terus-menerus.',
  'Internal & Global UCL Breach': 'Melewati UCL Internal & Global',
  'Hit Rp 23,757.34/SDR and Z = +2.51927 (#7 of 155), breaching L = 2 limits on both control charts.': 'Mencapai Rp 23.757,34/SDR dan Z = +2,51927 (#7 dari 155), menembus batas L = 2 di kedua peta kendali.',
  'Why L = 2 Beats L = 3 on Z-Scores': 'Mengapa L = 2 Lebih Sensitif dari L = 3',
  'With S(θ) ≈ 1, L = 3 spans ±3σ (99.7%) and masks anomalies like IDR (+2.52) and PHP (+2.77).': 'Dengan S(θ) ≈ 1, L = 3 mencakup ±3σ (99,7%) dan menutupi anomali seperti IDR (+2,52) dan PHP (+2,77).',
  // Globe layer pills & popover
  'Top 10': '10 Teratas',
  'SDR Core': 'Inti SDR',
  'Out of Control': 'Di Luar Kendali',
  'Elevated': 'Waspada',
  'Resilient': 'Tangguh',
  'Strong Outlier': 'Sangat Kuat',
  'Year': 'Tahun',
  'Table 2': 'Tabel 2',
  'Simulate L = 3 (99.7%)': 'Simulasi L = 3 (99,7%)',
  'Restore Paper L = 2.0': 'Kembalikan L = 2,0',
  'Inspect in 155-FX Chart →': 'Lihat di Grafik 155 FX →',
  'Focal': 'Fokus',
  // Sub-views
  'Global SDR Performance Globe': 'Globe Performa SDR Global',
  'Interactive orthographic globe mapping all 155 currencies against the IMF Special Drawing Rights basket. Click any glowing beacon to compare against the Indonesian Rupiah.': 'Globe ortografis interaktif yang memetakan 155 mata uang terhadap keranjang IMF Special Drawing Rights. Klik titik mana pun untuk membandingkan dengan Rupiah.',
  'SDR Basket': 'Keranjang SDR',
  'Stage 1 · Internal X̄ Control Chart (IDR / SDR)': 'Tahap 1 · Peta Kendali X̄ Internal (IDR / SDR)',
  '61 monthly end-of-month observations (April 2021 – April 2026) monitoring IDR against its own 5-year mean and standard deviation. White dots mark exact Table 1 values; cyan dots trace Paper Figure 1.': '61 observasi akhir bulan (April 2021 – April 2026) yang memantau IDR terhadap rata-rata dan simpangan baku 5 tahunnya sendiri. Titik putih = angka eksak Tabel 1; titik biru = kurva Gambar 1.',
  'L Width:': 'Lebar L:',
  'L = 2 (Paper)': 'L = 2 (Paper)',
  'Published Paper Table 1 — Exact Exchange Rates vs SDR': 'Tabel 1 Paper — Nilai Tukar Eksak terhadap SDR',
  'Date': 'Tanggal',
  'Status vs UCL': 'Status vs UCL',
  'Stage 2 · 155 Global Currencies Z-Score Control Chart': 'Tahap 2 · Peta Kendali Z-Score 155 Mata Uang Global',
  'Cross-currency standardization Z = (xᵢⱼ − x̄ⱼ) / sⱼ removing nominal scale differences. Exact Table 2 values highlight the 10 currencies above UCL at L = 2 (including IDR at #7).': 'Standarisasi lintas mata uang Z = (xᵢⱼ − x̄ⱼ) / sⱼ menghilangkan perbedaan skala nominal. Nilai eksak Tabel 2 menyorot 10 mata uang di atas UCL pada L = 2 (termasuk IDR di #7).',
  '2026 (Latest)': '2026 (Terbaru)',
  'All 155': 'Semua 155',
  'Top 10 (Table 2)': '10 Teratas (Tabel 2)',
  'Rank': 'Peringkat',
  'Code': 'Kode',
  'Country': 'Negara',
  'Region': 'Kawasan',
  'Control Status': 'Status Kendali',
  'Provenance': 'Sumber Data',
  'Table 2 Exact': 'Eksak Tabel 2',
  'Fig. 2–6 Recon.': 'Rekon. Gbr. 2–6',
  'Annual Progression · 2022 to 2026': 'Perkembangan Tahunan · 2022 hingga 2026',
  'How IDR shifted from below the global Center Line (2022) to approaching CL (2023), crossing above CL (2024), and breaching the Upper Control Limit (2025–2026).': 'Bagaimana posisi IDR bergeser dari di bawah garis pusat (2022), mendekati CL (2023), melewati CL (2024), hingga menembus batas kendali atas UCL (2025–2026).',
  '▶ Play Progression': '▶ Putar Progres',
  '⏸ Pause': '⏸ Jeda',
  'Read Journal Article ↗': 'Baca Artikel Jurnal ↗',
  'Abstract (Indonesian — Verbatim Summary)': 'Abstrak (Ringkasan Verbatim Bahasa Indonesia)',
  'Interactive L-Sensitivity Simulator (Section 2.4)': 'Simulator Interaktif Sensitivitas L (Bagian 2.4)',
  'Formulas & Standardization': 'Rumus & Standarisasi',
  'Authors (17 · Universitas Padjadjaran)': 'Penulis (17 · Universitas Padjadjaran)',
  'IMF SDR Basket (Aug 2023)': 'Keranjang IMF SDR (Agu 2023)',
  'References (Paper [1]–[11])': 'Daftar Pustaka (Paper [1]–[11])',
  'Exact paper data: Table 1 (9 pinned rows), Table 2 (Top 10 Z-scores), SDR weights & macro facts. Intermediate points & remaining 145 FX reconstructed transparently from Figs. 1–6.': 'Data eksak paper: Tabel 1 (9 baris), Tabel 2 (10 Z-score tertinggi), bobot SDR & konteks makro. Titik antara & 145 mata uang lainnya direkonstruksi secara transparan dari Gambar 1–6.',
  'Built by Muhamad Fadhli Alfarizi · Unpad Statistics': 'Dibuat oleh Muhamad Fadhli Alfarizi · Statistika Unpad',
  'In Control': 'Terkendali',
  'Masked': 'Tertutupi',
  'Breach': 'Melewati UCL',
  'Flagged': 'Terdeteksi',
  '> UCL Breach': '> Melewati UCL',
  'Breaches > UCL': 'Pelanggaran > UCL',
  'Center Line (CL)': 'Garis Pusat (CL)',
  'Two-Sided CI': 'Selang Kepercayaan (2 Sisi)',
  'L Factor': 'Faktor L',
  'FX > UCL (2026)': 'FX > UCL (2026)',
  'IDR Status': 'Status IDR'
};

const REVERSE_MAP_EN = Object.fromEntries(
  Object.entries(EXACT_MAP_ID).map(([en, id]) => [id, en])
);

const DYNAMIC_ID = [
  [/^L = ([\d.]+) · Breach$/, 'L = $1 · Melewati UCL'],
  [/^L = ([\d.]+) · Masked$/, 'L = $1 · Tertutupi'],
  [/^L = ([\d.]+) · In Control$/, 'L = $1 · Terkendali'],
  [/^155 Currencies · vs SDR · (\d+)$/, '155 Mata Uang · vs SDR · $1'],
  [/^IDR · Out of Control \(> ([\d.]+)σ\)$/, 'IDR · Di Luar Kendali (> $1σ)'],
  [/^IDR · Masked at L = ([\d.]+) \(99\.7%\)$/, 'IDR · Tertutupi pada L = $1 (99,7%)'],
  [/^IDR · In Control \((\d+)\)$/, 'IDR · Terkendali ($1)'],
  [/^Above UCL \(\+([\d.]+)\)$/, 'Di atas UCL (+$1)'],
  [/^Below LCL \(−([\d.]+)\)$/, 'Di bawah LCL (−$1)'],
  [/^(\d+) · Out of Control \((.*)\)$/, '$1 · Di Luar Kendali ($2)'],
  [/^(\d+) · Masked by L \((.*)\)$/, '$1 · Tertutupi oleh L ($2)'],
  [/^(\d+) · Resilient \((.*)\)$/, '$1 · Tangguh ($2)'],
  [/^(\d+) · Near CL \((.*)\)$/, '$1 · Dekat CL ($2)'],
  [/^(\d+) · Elevated \((.*)\)$/, '$1 · Waspada ($2)'],
  [/^(\d+)σ$/, '$1σ'],
  [/^Below Center Line \(CL\)$/, 'Di bawah Garis Pusat (CL)'],
  [/^Approaching Center Line \(CL\)$/, 'Mendekati Garis Pusat (CL)'],
  [/^Above Center Line \(CL\)$/, 'Di atas Garis Pusat (CL)'],
  [/^Above Upper Control Limit \(UCL\)$/, 'Di atas Batas Kendali Atas (UCL)'],
  [/^Rank #7 \/ 155 · Above UCL$/, 'Peringkat #7 / 155 · Di atas UCL'],
  [/^61-month mean$/, 'rata-rata 61 bulan'],
  [/^out of 155 currencies$/, 'dari 155 mata uang'],
  [/^Paper uses 2\.0$/, 'Paper menggunakan 2,0'],
  [/^Masked by L width$/, 'Tertutupi oleh lebar L'],
  [/^Apr 2026 \(Rp 23,757\)$/, 'Apr 2026 (Rp 23.757)'],
  [/^No matching currency in 155-FX dataset\.$/, 'Tidak ada mata uang yang cocok dalam 155 FX.']
];

const DYNAMIC_EN = [
  [/^L = ([\d.]+) · Melewati UCL$/, 'L = $1 · Breach'],
  [/^L = ([\d.]+) · Tertutupi$/, 'L = $1 · Masked'],
  [/^L = ([\d.]+) · Terkendali$/, 'L = $1 · In Control'],
  [/^155 Mata Uang · vs SDR · (\d+)$/, '155 Currencies · vs SDR · $1'],
  [/^IDR · Di Luar Kendali \(> ([\d.]+)σ\)$/, 'IDR · Out of Control (> $1σ)'],
  [/^IDR · Tertutupi pada L = ([\d.]+) \(99,7%\)$/, 'IDR · Masked at L = $1 (99.7%)'],
  [/^IDR · Terkendali \((\d+)\)$/, 'IDR · In Control ($1)'],
  [/^Di atas UCL \(\+([\d.]+)\)$/, 'Above UCL (+$1)'],
  [/^Di bawah LCL \(−([\d.]+)\)$/, 'Below LCL (−$1)'],
  [/^(\d+) · Di Luar Kendali \((.*)\)$/, '$1 · Out of Control ($2)'],
  [/^(\d+) · Tertutupi oleh L \((.*)\)$/, '$1 · Masked by L ($2)'],
  [/^(\d+) · Tangguh \((.*)\)$/, '$1 · Resilient ($2)'],
  [/^(\d+) · Dekat CL \((.*)\)$/, '$1 · Near CL ($2)'],
  [/^(\d+) · Waspada \((.*)\)$/, '$1 · Elevated ($2)'],
  [/^Di bawah Garis Pusat \(CL\)$/, 'Below Center Line (CL)'],
  [/^Mendekati Garis Pusat \(CL\)$/, 'Approaching Center Line (CL)'],
  [/^Di atas Garis Pusat \(CL\)$/, 'Above Center Line (CL)'],
  [/^Di atas Batas Kendali Atas \(UCL\)$/, 'Above Upper Control Limit (UCL)'],
  [/^Peringkat #7 \/ 155 · Di atas UCL$/, 'Rank #7 / 155 · Above UCL'],
  [/^rata-rata 61 bulan$/, '61-month mean'],
  [/^dari 155 mata uang$/, 'out of 155 currencies'],
  [/^Paper menggunakan 2,0$/, 'Paper uses 2.0'],
  [/^Tertutupi oleh lebar L$/, 'Masked by L width'],
  [/^Apr 2026 \(Rp 23\.757\)$/, 'Apr 2026 (Rp 23,757)'],
  [/^Tidak ada mata uang yang cocok dalam 155 FX\.$/, 'No matching currency in 155-FX dataset.']
];

function translateText(raw, lang) {
  const trimmed = raw.trim();
  if (!trimmed) return raw;
  const map = lang === 'id' ? EXACT_MAP_ID : REVERSE_MAP_EN;
  if (Object.prototype.hasOwnProperty.call(map, trimmed)) {
    return raw.replace(trimmed, map[trimmed]);
  }
  const rules = lang === 'id' ? DYNAMIC_ID : DYNAMIC_EN;
  for (const [re, rep] of rules) {
    if (re.test(trimmed)) {
      return raw.replace(trimmed, trimmed.replace(re, rep));
    }
  }
  return raw;
}

export function applyLanguage(lang) {
  const target = lang === 'id' ? 'id' : 'en';
  document.documentElement.lang = target;

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    const parent = node.parentElement;
    if (!parent || parent.tagName === 'SCRIPT' || parent.tagName === 'STYLE') continue;
    const next = translateText(node.nodeValue, target);
    if (next !== node.nodeValue) node.nodeValue = next;
  }

  const searchInput = document.getElementById('currency-search');
  if (searchInput) {
    searchInput.placeholder =
      target === 'id'
        ? 'Cari 155 mata uang, kode ISO, negara...'
        : 'Search 155 currencies, ISO code, country...';
  }

  document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
    const active = btn.dataset.langBtn === target;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  try {
    localStorage.setItem('rupiah-obs-lang', target);
  } catch (_) {}
}

export function getSavedLanguage() {
  try {
    const v = localStorage.getItem('rupiah-obs-lang');
    if (v === 'id' || v === 'en') return v;
  } catch (_) {}
  return 'id';
}
