/**
 * Rupiah. Observatory — lightweight main controller.
 * - Lazy-loads /data/*.json via IntersectionObserver
 * - Bilingual ID (default) / EN toggle
 * - Light / Dark theme toggle (localStorage wrapped in try/catch)
 * - Hash deep links (#idr, #asean), debounced search, 20-row table pagination
 * - Desktop-only opt-in globe (auto-disabled on mobile / saveData / reduced-motion / low-memory)
 */

import {
  exportPng,
  exportSvg,
  renderSdrBasketChart,
  renderStage1Chart,
  renderStage2DotPlot,
  renderYearlyChart,
  renderZHistogram
} from './charts.js';

const I18N = {
  id: {
    skip: 'Lewati ke konten utama',
    nav1: 'Ringkasan', nav2: 'Cara Membaca', nav3: 'Tahap 1', nav4: 'Tahap 2', nav5: '2022–2026', nav6: 'Sensitivitas L', nav9: 'Makalah',
    themeDark: 'Gelap', themeLight: 'Terang',
    heroKicker: 'Seminar Nasional Statistika Aktuaria V (2026) · Departemen Statistika FMIPA Unpad',
    heroTitle: 'Analisis Performa Rupiah Terhadap Mata Uang Global Menggunakan X̄ Control Chart',
    heroFinding: '◆ IDR +2,52σ · peringkat #7/155 · melewati UCL (L = 2)',
    heroLead: 'Makalah ini memeriksa apakah pelemahan rupiah pada 2026 sekadar mengikuti tren global atau telah menyimpang secara statistik dari riwayatnya sendiri dibandingkan 154 mata uang lain. Data akhir bulan periode April 2021 – April 2026 (61 bulan) diukur terhadap Special Drawing Rights (SDR) IMF.',
    kpi1Label: 'IDR per SDR (30 Apr 2026)', kpi1Note: 'Data paper (Tabel 1) · melewati UCL internal',
    kpi2Label: 'Skor Z IDR (155 mata uang)', kpi2Note: 'Data paper (Tabel 2) · peringkat #7 dari 155',
    kpi3Label: 'Penguatan puncak internal', kpi3Val: 'Agu 2022', kpi3Note: '31 Agustus 2022 · terdekat dengan LCL',
    summarySubHeading: 'Ringkasan penelitian',
    kpi4Label: 'USD/IDR Mei 2026 (paper)', kpi4Note: 'Abstrak: Rp 17.800 · Pendahuluan: Rp 17.600',
    rqTitle: 'Pertanyaan penelitian', rqBody: 'Apakah pelemahan rupiah pada 2026 merupakan anomali spesifik Indonesia, atau bagian dari pergeseran nilai tukar yang dialami mata uang dunia secara bersamaan?',
    objTitle: 'Tiga tujuan penelitian',
    objList: '<li>Menganalisis performa IDR terhadap SDR periode 2021–2026 dengan X̄ Control Chart.</li><li>Membandingkan posisi IDR di antara 155 mata uang berbasis skor Z.</li><li>Mengkaji apakah pelemahan melewati Rp 17.600/USD bersifat spesifik domestik atau tren global.</li>',
    concTitle: 'Kesimpulan utama', concBody: 'Baik secara internal maupun lintas 155 mata uang, IDR berada di atas UCL pada L = 2 (out of control). Pola ini menunjukkan penyimpangan signifikan yang memerlukan evaluasi faktor domestik di luar tekanan eksternal.',
    sec2Num: 'Bagian 2', sec2Title: 'Cara membaca grafik',
    sec2Lead: 'Pada nilai tukar terhadap SDR, angka yang lebih tinggi berarti dibutuhkan lebih banyak rupiah untuk memperoleh 1 unit SDR (rupiah melemah). Posisi di atas batas atas (UCL) menandakan pelemahan yang perlu dievaluasi.',
    read1Badge: '◆ Di atas UCL (> +2σ)', read1Text: 'Pelemahan melebihi variasi normal historis. Ditandai warna merah dan bentuk belah ketupat agar tidak bergantung pada warna saja.',
    read2Badge: 'Di bawah LCL (< −2σ)', read2Text: 'Mata uang menunjukkan ketahanan atau penguatan relatif terhadap SDR selama periode pengamatan.',
    read3Badge: 'Kurva naik = melemah', read3Text: 'Nilai tukar dicatat sebagai unit mata uang lokal per 1 SDR. Kenaikan kurva berarti daya beli mata uang terhadap SDR menurun.',
    read4Badge: 'Lebar batas L = 2', read4Text: 'Secara distribusi normal, L = 2 mencakup ~95,4% dua sisi (atau 97,7% satu sisi batas atas). Paper menyebut "~95%" di abstrak dan "97,7%" di Bagian III.',
    zNote: '<strong>Apa yang diukur skor Z?</strong> Skor Z dihitung per mata uang terhadap riwayatnya sendiri sepanjang April 2021 – April 2026: <code>Z = (x − x̄) / s</code>. Angka Z tidak membandingkan level nominal antarnegara secara langsung, melainkan seberapa jauh tiap mata uang menyimpang dari rata-ratanya sendiri.',
    glossTitle: 'Glosarium istilah singkat',
    sec3Num: 'Bagian 3', sec3Title: 'Tahap 1: IDR terhadap dirinya sendiri (61 bulan)',
    sec3Lead: 'Memantau nilai tukar akhir bulan IDR/SDR dari April 2021 hingga April 2026 terhadap rata-rata dan simpangan bakunya sendiri. Setelah menguat hingga 31 Agustus 2022, rupiah melemah bertahap hingga menembus UCL pada 30 April 2026 (Rp 23.757,34/SDR).',
    provPaper: 'Data paper', provRecon: 'Rekonstruksi',
    s1Prov1: '9 titik Tabel 1 (Apr–Nov 2021 & Apr 2026) adalah angka eksak dari PDF.',
    s1Prov2: '52 titik antara Des 2021 – Mar 2026 didigitasi mengikuti kurva Gambar 1.',
    s1FigTitle: 'Peta kendali bulanan IDR per 1 SDR (April 2021 – April 2026)',
    dlSvg: 'Unduh SVG', dlPng: 'Unduh PNG', dlCsv: 'CSV', dlJson: 'JSON',
    legPaper: 'Data paper (Tabel 1)', legRecon: 'Rekonstruksi (Gambar 1)', legBreach: 'Melewati UCL (> L×σ)',
    s1Caption: 'Ringkasan teks: Posisi terkuat terjadi pada 31 Agustus 2022 mendekati LCL. Satu-satunya titik yang melewati UCL pada L = 2 adalah 30 April 2026 (Rp 23.757,34/SDR).',
    t1Title: 'Tabel 1. Nilai tukar eksak terhadap SDR (dikutip dari paper)',
    thDate: 'Tanggal', thSource: 'Sumber', thCode: 'Kode', thCountry: 'Negara', thRegion: 'Kawasan', thStatus: 'Status',
    sec4Num: 'Bagian 4', sec4Title: 'Tahap 2: Perbandingan 155 mata uang (skor Z)',
    sec4Lead: 'Setiap mata uang distandarisasi terhadap riwayatnya sendiri sepanjang 2021–2026 agar penyimpangan antarnegara bisa dibandingkan pada skala yang sama. Pada 2026, Indonesia mencatat Z = +2,51927 (peringkat #7 dari 155) dan melewati UCL (L = 2).',
    s2Prov1: '10 mata uang Tabel 2 adalah nilai eksak PDF (INR = India, BTN = Bhutan).',
    s2Prov2: '145 mata uang lainnya adalah rekonstruksi deterministik mengikuti sebaran Gambar 2.',
    s2FigTitle: 'Grafik titik terurut 155 mata uang berdasarkan skor Z',
    s2FigSub: 'Tampilan bawaan 2D ringan. IDR ditandai biru gelap & belah ketupat; nilai melewati UCL ditandai merah.',
    btnFocusIdr: 'Fokus IDR', btnAsean: 'ASEAN', btnViewGlobe: 'Lihat globe', closeGlobe: 'Tutup globe',
    legUcl155: 'Melewati UCL (◆)', legPeer: 'Mata uang lain (rekonstruksi)',
    s2Caption: 'Ringkasan teks: 10 mata uang melampaui +2,0σ pada Tabel 2 paper (Iran tertinggi +3,89σ; Indonesia #7 +2,52σ). Pilih ASEAN untuk menyorot IDR, PHP, THB, MYR, VND, dan SGD.',
    globeTitle: 'Tampilan opsional: Globe sebaran skor Z', globeSub: 'Dimuat atas permintaan (desktop saja, tanpa rotasi otomatis). Seret untuk memutar; jeda otomatis saat keluar layar.',
    histTitle: 'Distribusi skor Z (155 mata uang) dan persentil IDR',
    histCaption: 'Catatan: Sebaran di luar 10 nilai Tabel 2 menggunakan rekonstruksi sesuai Gambar 2; hanya posisi relatif IDR di peringkat #7/155 yang berasal persis dari Tabel 2.',
    t2Title: 'Tabel 2. 10 mata uang dengan pelemahan relatif terbesar (Z tertinggi)',
    t2Note: 'Catatan koreksi label: pada PDF asli, nama negara untuk INR dan BTN tertukar (keduanya bernilai 2,873633 karena BTN dipatok 1:1 terhadap INR). Tabel ini menggunakan INR = India dan BTN = Bhutan. Judul tabel asli di paper ("Data 10 Negara Terbaik") diubah agar sesuai konteks statistik pelemahan.',
    macro1Title: 'Dinamika USD/IDR 2026 vs krisis 1998',
    macro1List: '<li><strong>Mei 2026 (abstrak):</strong> mencapai Rp 17.800/USD.</li><li><strong>Mei 2026 (pendahuluan):</strong> menyebut level Rp 17.600/USD.</li><li><strong>Rentang 52-minggu:</strong> Rp 16.085 – Rp 17.800,5 (+8,0% YoY, ref. [3]).</li><li><strong>Konteks 1997–1998:</strong> pra-krisis Rp 2.300–2.600/USD; puncak awal 1998 ~Rp 17.000/USD.</li><li><strong>Nuansa fundamental:</strong> para ekonom yang dikutip paper menegaskan kondisi saat ini berbeda dari 1998 (cadangan devisa lebih kuat, perbankan lebih sehat, instrumen stabilisasi lebih modern).</li>',
    macro2Title: 'Tekanan eksternal & respons Bank Indonesia',
    macro2List: '<li><strong>Suku bunga The Fed:</strong> ekspektasi suku bunga AS bertahan tinggi memperkuat dolar AS.</li><li><strong>Arus modal keluar:</strong> penjualan obligasi dan saham domestik mendorong permintaan USD.</li><li><strong>BI-Rate:</strong> dipertahankan pada <strong>4,75%</strong> (Tinjauan Kebijakan Moneter Maret 2026).</li><li><strong>Intervensi valas:</strong> pasar spot, Non-Deliverable Forward (NDF) luar negeri, dan Domestic NDF (DNDF).</li>',
    lim1Title: '1. Deret bertren mudah menyentuh UCL',
    lim1Body: 'Data nilai tukar umumnya tidak stasioner dan mengandung tren. Tanpa pemodelan deret waktu (mis. differencing/ARIMA) terlebih dahulu, titik akhir pada deret yang terus naik secara alami cenderung mendekati atau melampaui batas UCL.',
    lim2Title: '2. Skor Z relatif terhadap riwayat sendiri',
    lim2Body: 'Standarisasi per mata uang menghilangkan skala nominal dan juga volatilitas historis absolut. Mata uang yang biasanya sangat stabil bisa tampak ekstrem meski perubahan persentasenya lebih kecil dibanding negara lain.',
    lim3Title: '3. Faktor domestik vs eksternal belum dipisah',
    lim3Body: 'Peta kendali mendeteksi adanya penyimpangan, tetapi tidak mengidentifikasi atau mengkuantifikasi porsi penyebab domestik dibandingkan guncangan global (kebijakan The Fed, arus modal, geopolitik).',
    lim4Title: '4. Tahap 1 menyerupai I-Chart',
    lim4Body: 'Tahap 1 memplot satu observasi akhir bulan per titik waktu (bukan rata-rata subgrup). Secara teknis SPC, grafik ini lebih dekat dengan Individual Control Chart (I-Chart) dibanding X̄ chart subgrup klasik.',
    footer1: 'Rupiah. Observatory — penyajian data-jurnal statis untuk makalah SNSA V (2026). Nilai eksak paper dan nilai rekonstruksi selalu ditandai terpisah.',
    all155Title: 'Daftar lengkap 155 mata uang (filter, urutkan, halaman)',
    optAllReg: 'Semua kawasan', optAllStatus: 'Semua status', optUcl: 'Melewati UCL (> L)', optIn: 'Dalam kendali', optPaperOnly: 'Data paper saja',
    prev: 'Sebelumnya', next: 'Berikutnya',
    sec5Num: 'Bagian 5', sec5Title: 'Perkembangan 2022–2026',
    sec5Lead: 'Rata-rata tahunan pada peta kendali lintas negara (Gambar 3–6 pada paper) menunjukkan pergeseran bertahap posisi IDR dari di bawah garis pusat (2022) hingga menembus batas atas UCL (2025–2026).',
    yProv1: 'Arah posisi kualitatif 2022–2026 dan angka Z 2026 (+2,51927) dikutip dari paper.',
    yProv2: 'Angka Z tahunan 2022–2025 adalah estimasi ilustratif untuk visualisasi.',
    yFigTitle: 'Pergeseran posisi skor Z tahunan IDR (2022–2026)',
    yFigSub: 'Garis putus-putus merah menunjukkan UCL.',
    sec6Num: 'Bagian 6', sec6Title: 'Sensitivitas lebar batas L', simBadge: 'Ilustrasi, bukan hasil paper',
    sec6Lead: 'Makalah menggunakan L = 2 karena pada data terstandarisasi (S ≈ 1), nilai L = 3 akan membentuk rentang ±3σ (99,7%) sehingga menyulitkan pendeteksian penyimpangan. Uji dampak perubahan L di bawah ini.',
    simFootnote: 'Catatan: Perubahan L ikut memperbarui garis UCL/LCL pada grafik Tahap 1, Tahap 2, histogram, dan tabel 155 mata uang.',
    sec7Num: 'Bagian 7', sec7Title: 'Konteks makro & penyebab', quotedBadge: 'Dikutip dari paper',
    sec7Lead: 'Berikut konteks ekonomi dan respons kebijakan yang dikutip langsung dari Bagian I dan II.2 makalah. Teks paper mencantumkan dua angka puncak Mei 2026 (Rp 17.800 di abstrak dan Rp 17.600 di pendahuluan).',
    sdrTitle: 'Komposisi keranjang IMF SDR (per Agustus 2023)', sdrSub: 'Data paper (Bagian 2.2) · total bobot = 100,00%.',
    sec8Num: 'Bagian 8', sec8Title: 'Keterbatasan metodologis',
    sec8Lead: 'Pembacaan hasil X̄ Control Chart pada data nilai tukar perlu mempertimbangkan empat batasan statistik berikut.',
    sec9Num: 'Bagian 9', sec9Title: 'Makalah, kutipan & unduh data', openJournal: 'Buka halaman jurnal ↗',
    authorsTitle: 'Penulis (17 · Universitas Padjadjaran)', citeTitle: 'Kutip makalah ini', copyCite: 'Salin kutipan', copied: 'Disalin.',
    refsTitle: 'Daftar pustaka (verbatim dari makalah [1]–[11])',
    statusUcl: '◆ > UCL', statusIn: 'Dalam kendali', statusLcl: '< LCL',
    globeDisabled: 'Globe dinonaktifkan otomatis di layar kecil / hemat data / reduced motion / perangkat memori rendah. Gunakan grafik 2D di atas.'
  },
  en: {
    skip: 'Skip to main content',
    nav1: 'Summary', nav2: 'How to Read', nav3: 'Stage 1', nav4: 'Stage 2', nav5: '2022–2026', nav6: 'L Sensitivity', nav9: 'Paper',
    themeDark: 'Dark', themeLight: 'Light',
    heroKicker: 'Seminar Nasional Statistika Aktuaria V (2026) · Department of Statistics, Universitas Padjadjaran',
    heroTitle: "Analysis of the Rupiah's Performance Against Global Currencies Using an X̄ Control Chart",
    heroFinding: '◆ IDR +2.52σ · rank #7/155 · above UCL (L = 2)',
    heroLead: 'This paper examines whether the rupiah’s 2026 weakening merely reflects a global trend or departs statistically from its own history compared with 154 other currencies. End-of-month data (April 2021 – April 2026, 61 months) are measured against IMF Special Drawing Rights (SDR).',
    kpi1Label: 'IDR per SDR (30 Apr 2026)', kpi1Note: 'Paper data (Table 1) · breaches internal UCL',
    kpi2Label: 'IDR Z-score (155 currencies)', kpi2Note: 'Paper data (Table 2) · rank #7 of 155',
    kpi3Label: 'Peak internal strength', kpi3Val: 'Aug 2022', kpi3Note: '31 August 2022 · nearest to LCL',
    summarySubHeading: 'Research overview',
    kpi4Label: 'USD/IDR May 2026 (paper)', kpi4Note: 'Abstract: Rp 17,800 · Intro: Rp 17,600',
    rqTitle: 'Research question', rqBody: 'Is the rupiah’s 2026 depreciation an Indonesia-specific anomaly, or part of a broader shift experienced across global currencies simultaneously?',
    objTitle: 'Three research objectives',
    objList: '<li>Analyze IDR performance against SDR (2021–2026) using an X̄ Control Chart.</li><li>Compare IDR’s position across 155 global currencies using standardized Z-scores.</li><li>Assess whether weakening past Rp 17,600/USD is domestic-specific or part of a global trend.</li>',
    concTitle: 'Core conclusion', concBody: 'Both internally and across 155 currencies, IDR sits above UCL at L = 2 (out of control). This signals a statistically significant departure warranting evaluation of domestic factors beyond external pressure.',
    sec2Num: 'Section 2', sec2Title: 'How to read the charts',
    sec2Lead: 'Because exchange rates are quoted per 1 SDR, a higher value means more rupiah are needed to buy 1 SDR (rupiah weakens). Sitting above the Upper Control Limit (UCL) signals weakening that warrants evaluation.',
    read1Badge: '◆ Above UCL (> +2σ)', read1Text: 'Weakening exceeds normal historical variation. Marked with both red color and a diamond shape for non-color accessibility.',
    read2Badge: 'Below LCL (< −2σ)', read2Text: 'The currency exhibited relative resilience or strengthening against SDR during the observation window.',
    read3Badge: 'Rising line = weaker', read3Text: 'Rates are expressed as local units per 1 SDR. Upward movement means declining purchasing power relative to SDR.',
    read4Badge: 'Width factor L = 2', read4Text: 'Under normality, L = 2 spans ~95.4% two-sided (97.7% one-sided upper tail). The paper states "~95%" in the abstract and "97.7%" in Section III.',
    zNote: '<strong>What does Z-score measure?</strong> Z is computed within each currency against its own April 2021 – April 2026 history: <code>Z = (x − x̄) / s</code>. It compares relative deviations from each currency’s own average, not raw nominal exchange-rate levels.',
    glossTitle: 'Quick glossary',
    sec3Num: 'Section 3', sec3Title: 'Stage 1: IDR against itself (61 months)',
    sec3Lead: 'Tracks end-of-month IDR/SDR from April 2021 to April 2026 against its own mean and standard deviation. After peaking in strength on 31 August 2022, IDR weakened steadily and breached UCL on 30 April 2026 (Rp 23,757.34/SDR).',
    provPaper: 'Paper data', provRecon: 'Reconstructed',
    s1Prov1: '9 Table 1 rows (Apr–Nov 2021 & Apr 2026) are verbatim from the PDF.',
    s1Prov2: '52 points between Dec 2021 – Mar 2026 are digitized from Figure 1.',
    s1FigTitle: 'Monthly IDR per 1 SDR control chart (April 2021 – April 2026)',
    dlSvg: 'Export SVG', dlPng: 'Export PNG', dlCsv: 'CSV', dlJson: 'JSON',
    legPaper: 'Paper data (Table 1)', legRecon: 'Reconstructed (Fig. 1)', legBreach: 'Above UCL (> L×σ)',
    s1Caption: 'Text summary: Strongest IDR position occurred on 31 August 2022 near LCL. The only breach above UCL at L = 2 is 30 April 2026 (Rp 23,757.34/SDR).',
    t1Title: 'Table 1. Exact exchange rates against SDR (from paper)',
    thDate: 'Date', thSource: 'Source', thCode: 'Code', thCountry: 'Country', thRegion: 'Region', thStatus: 'Status',
    sec4Num: 'Section 4', sec4Title: 'Stage 2: Comparison across 155 currencies (Z-score)',
    sec4Lead: 'Each currency is standardized against its own 2021–2026 history so cross-country deviations share a common scale. In 2026, Indonesia recorded Z = +2.51927 (rank #7 of 155) and breached UCL (L = 2).',
    s2Prov1: '10 Table 2 rows are exact PDF values (INR = India, BTN = Bhutan).',
    s2Prov2: 'The remaining 145 currencies are deterministic reconstructions matching Figure 2.',
    s2FigTitle: 'Sorted 2D dot plot of 155 currencies by Z-score',
    s2FigSub: 'Lightweight 2D default view. IDR is highlighted in dark blue & diamond; > UCL breaches in red.',
    btnFocusIdr: 'Focus IDR', btnAsean: 'ASEAN', btnViewGlobe: 'View globe', closeGlobe: 'Close globe',
    legUcl155: 'Above UCL (◆)', legPeer: 'Other currencies (reconstructed)',
    s2Caption: 'Text summary: 10 currencies exceed +2.0σ in Paper Table 2 (Iran highest at +3.89σ; Indonesia #7 at +2.52σ). Select ASEAN to highlight IDR, PHP, THB, MYR, VND, and SGD.',
    globeTitle: 'Optional view: Z-score globe', globeSub: 'Loaded on demand (desktop only, no auto-rotate). Drag to inspect; pauses automatically off-screen.',
    histTitle: 'Z-score distribution (155 currencies) & IDR percentile',
    histCaption: 'Note: Distribution outside the 10 Table 2 rows is reconstructed to match Figure 2; only IDR’s #7/155 rank is verbatim from Table 2.',
    t2Title: 'Table 2. 10 currencies with the largest relative weakening (highest Z)',
    t2Note: 'Label correction note: in the original PDF, country labels for INR and BTN were swapped (both equal 2.873633 because BTN is pegged 1:1 to INR). This table uses INR = India and BTN = Bhutan. The original table title ("Data 10 Negara Terbaik") is renamed to reflect relative weakening.',
    macro1Title: '2026 USD/IDR dynamics vs 1998 crisis',
    macro1List: '<li><strong>May 2026 (abstract):</strong> reached Rp 17,800/USD.</li><li><strong>May 2026 (intro):</strong> cites Rp 17,600/USD.</li><li><strong>52-week range:</strong> Rp 16,085 – Rp 17,800.5 (+8.0% YoY, ref. [3]).</li><li><strong>1997–1998 context:</strong> pre-crisis Rp 2,300–2,600/USD; early 1998 peak ~Rp 17,000/USD.</li><li><strong>Fundamental nuance:</strong> economists cited in the paper note current fundamentals differ from 1998 (stronger reserves, healthier banks, modern stabilization tools).</li>',
    macro2Title: 'External pressures & Bank Indonesia response',
    macro2List: '<li><strong>Fed rates:</strong> higher-for-longer US rate expectations strengthen USD.</li><li><strong>Capital outflow:</strong> domestic bond and equity selling lifts USD demand.</li><li><strong>BI-Rate:</strong> maintained at <strong>4.75%</strong> (March 2026 Monetary Policy Review).</li><li><strong>FX intervention:</strong> spot market, offshore NDF, and domestic DNDF.</li>',
    lim1Title: '1. Trending series naturally approach UCL',
    lim1Body: 'Exchange rates are typically non-stationary and trending. Without prior time-series modeling (e.g., differencing/ARIMA), trailing points on a rising series naturally move toward or above UCL.',
    lim2Title: '2. Z-score is relative to own history',
    lim2Body: 'Within-currency standardization removes nominal scale and absolute historical volatility. Normally stable currencies may appear extreme despite smaller percentage moves.',
    lim3Title: '3. Domestic vs external drivers are not separated',
    lim3Body: 'Control charts flag statistical deviations but do not isolate domestic policy causes from global shocks (Fed rates, capital flows, geopolitics).',
    lim4Title: '4. Stage 1 resembles an I-Chart',
    lim4Body: 'Stage 1 plots a single end-of-month observation per time point (not subgroup means). Technically, this is closer to an Individual Control Chart (I-Chart) than a classic subgroup X̄ chart.',
    footer1: 'Rupiah. Observatory — static academic data-journal edition for SNSA V (2026). Exact paper values and reconstructions are always tagged separately.',
    all155Title: 'Full 155-currency table (filter, sort, paginate)',
    optAllReg: 'All regions', optAllStatus: 'All statuses', optUcl: 'Above UCL (> L)', optIn: 'In control', optPaperOnly: 'Paper data only',
    prev: 'Previous', next: 'Next',
    sec5Num: 'Section 5', sec5Title: '2022–2026 progression',
    sec5Lead: 'Annual snapshots in the cross-country control charts (Figures 3–6) trace IDR moving from below the center line (2022) to breaching UCL (2025–2026).',
    yProv1: 'Qualitative 2022–2026 regime positions and 2026 Z (+2.51927) come from the paper.',
    yProv2: 'Numeric 2022–2025 Z estimates are illustrative reconstructions.',
    yFigTitle: 'Annual IDR Z-score progression (2022–2026)',
    yFigSub: 'Dashed red line denotes UCL.',
    sec6Num: 'Section 6', sec6Title: 'Control width (L) sensitivity', simBadge: 'Illustration, not paper output',
    sec6Lead: 'The paper selects L = 2 because standardized data (S ≈ 1) under L = 3 spans ±3σ (99.7%), masking moderate deviations. Test different L values below.',
    simFootnote: 'Note: Adjusting L updates UCL/LCL lines on Stage 1, Stage 2, the histogram, and the 155-currency table above.',
    sec7Num: 'Section 7', sec7Title: 'Macro context & drivers', quotedBadge: 'Quoted from paper',
    sec7Lead: 'Economic context and policy responses cited directly from Sections I and II.2. Note that the paper reports two May 2026 nominal peaks (Rp 17,800 in the abstract and Rp 17,600 in the intro).',
    sdrTitle: 'IMF SDR basket composition (as of Aug 2023)', sdrSub: 'Paper data (Section 2.2) · total weight = 100.00%.',
    sec8Num: 'Section 8', sec8Title: 'Methodological limitations',
    sec8Lead: 'Interpreting an X̄ Control Chart on exchange rates requires noting four statistical caveats.',
    sec9Num: 'Section 9', sec9Title: 'Paper, citations & data downloads', openJournal: 'Open journal page ↗',
    authorsTitle: 'Authors (17 · Universitas Padjadjaran)', citeTitle: 'Cite this paper', copyCite: 'Copy citation', copied: 'Copied.',
    refsTitle: 'References (verbatim from paper [1]–[11])',
    statusUcl: '◆ > UCL', statusIn: 'In control', statusLcl: '< LCL',
    globeDisabled: 'Globe is automatically disabled on small screens, Save-Data, reduced-motion, or low-memory devices. Use the 2D dot plot above.'
  }
};

const ASEAN_CODES = new Set(['IDR', 'PHP', 'THB', 'MYR', 'VND', 'SGD']);

const state = {
  lang: 'id',
  L: 2,
  meta: null,
  stage1: null,
  stage2: null,
  yearly: null,
  search: '',
  region: 'all',
  status: 'all',
  sortKey: 'rank',
  sortDir: 'asc',
  page: 1,
  perPage: 20,
  highlightSet: null,
  citeFmt: 'apa',
  globeInst: null
};

const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));
const tooltip = $('#chart-tooltip');

function showTip(html, x, y) {
  if (!html) return tooltip.classList.remove('visible');
  tooltip.innerHTML = html;
  tooltip.classList.add('visible');
  const tw = tooltip.offsetWidth || 200;
  const th = tooltip.offsetHeight || 56;
  tooltip.style.left = `${Math.min(window.innerWidth - tw - 10, Math.max(10, x + 12))}px`;
  tooltip.style.top = `${Math.min(window.innerHeight - th - 10, Math.max(10, y - th - 6))}px`;
}

function fmtNum(v, dec = 2) {
  return Number(v).toLocaleString(state.lang === 'id' ? 'id-ID' : 'en-US', {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec
  });
}

/* ---------- Data Loading (lazy per section) ---------- */
const cache = {};
async function loadJson(file) {
  if (cache[file]) return cache[file];
  const resp = await fetch(`data/${file}`);
  if (!resp.ok) throw new Error(`${file}: HTTP ${resp.status}`);
  cache[file] = await resp.json();
  return cache[file];
}

/* ---------- Language & Theme ---------- */
function applyLang(lang) {
  state.lang = lang;
  document.documentElement.lang = lang;
  const dict = I18N[lang];
  $$('[data-i18n]').forEach((el) => {
    const k = el.dataset.i18n;
    if (dict[k]) el.textContent = dict[k];
  });
  $$('[data-i18n-html]').forEach((el) => {
    const k = el.dataset.i18nHtml;
    if (dict[k]) el.innerHTML = dict[k];
  });
  $('#lang-toggle').textContent = lang === 'id' ? 'EN' : 'ID';
  $('#filter-search').placeholder = lang === 'id' ? 'Cari kode, negara, atau mata uang...' : 'Search code, country, or currency...';
  updateThemeButton();
  if (state.stage1) drawStage1();
  if (state.stage2) { drawStage2(); renderTable155(); }
  if (state.yearly) drawYearly();
  if (state.meta) { drawSdr(); renderMetaSections(); }
  if (state.stage1 && state.stage2) renderSimKpis();
  try { localStorage.setItem('ro-lang', lang); } catch (_) {}
}

function currentTheme() {
  const explicit = document.documentElement.getAttribute('data-theme');
  if (explicit) return explicit;
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function updateThemeButton() {
  const dark = currentTheme() === 'dark';
  const d = I18N[state.lang];
  $('#theme-toggle').textContent = dark ? d.themeLight : d.themeDark;
}

function toggleTheme() {
  const next = currentTheme() === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  try { localStorage.setItem('ro-theme', next); } catch (_) {}
  updateThemeButton();
  state.globeInst?.redraw();
}

/* ---------- Normal CDF for L sensitivity ---------- */
function twoSidedPct(L) {
  const t = 1 / (1 + 0.2316419 * L);
  const d = 0.3989423 * Math.exp((-L * L) / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return (1 - 2 * p) * 100;
}

/* ---------- Render Functions ---------- */
function drawStage1() {
  if (!state.stage1) return;
  const lim = state.stage1.limits[String(state.L)] || state.stage1.limits['2'];
  $('#s1-limits-sub').textContent = `L = ${fmtNum(state.L, 1)} · CL ≈ Rp ${fmtNum(lim.cl, 0)} · LCL ≈ Rp ${fmtNum(lim.lcl, 0)} · UCL ≈ Rp ${fmtNum(lim.ucl, 0)}`;
  renderStage1Chart($('#stage1-chart'), state.stage1, state.L, state.lang, showTip);
}

function drawStage2() {
  if (!state.stage2) return;
  renderStage2DotPlot($('#stage2-dotplot'), state.stage2.currencies, state.L, state.lang, state.highlightSet, showTip);
  renderZHistogram($('#z-histogram'), state.stage2.currencies, state.L, state.stage2.idrZ, state.stage2.idrPercentile, state.lang);
  $('#hist-sub').textContent =
    state.lang === 'id'
      ? `IDR berada di persentil ke-${fmtNum(state.stage2.idrPercentile, 1)} (di atas ${fmtNum(state.stage2.idrPercentile, 1)}% mata uang dalam dataset).`
      : `IDR sits at the ${fmtNum(state.stage2.idrPercentile, 1)}th percentile (above ${fmtNum(state.stage2.idrPercentile, 1)}% of currencies in this dataset).`;
}

function filteredRows() {
  if (!state.stage2) return [];
  const q = state.search.trim().toLowerCase();
  let rows = state.stage2.currencies.filter((c) => {
    if (state.region === 'ASEAN' && !c.isASEAN) return false;
    if (state.region !== 'all' && state.region !== 'ASEAN' && c.region !== state.region) return false;
    if (state.status === 'ucl' && c.z <= state.L) return false;
    if (state.status === 'in' && c.z > state.L) return false;
    if (state.status === 'paper' && c.provenance !== 'paper') return false;
    if (q && !c.code.toLowerCase().includes(q) && !c.country.toLowerCase().includes(q) && !c.name.toLowerCase().includes(q)) return false;
    return true;
  });
  const m = state.sortDir === 'asc' ? 1 : -1;
  rows.sort((a, b) => {
    if (state.sortKey === 'rank') return (a.rank - b.rank) * m;
    if (state.sortKey === 'z') return (a.z - b.z) * m;
    if (state.sortKey === 'code') return a.code.localeCompare(b.code) * m;
    return a.country.localeCompare(b.country) * m;
  });
  return rows;
}

function renderTable155() {
  if (!state.stage2) return;
  const rows = filteredRows();
  const totalPages = Math.max(1, Math.ceil(rows.length / state.perPage));
  state.page = Math.min(state.page, totalPages);
  const start = (state.page - 1) * state.perPage;
  const slice = rows.slice(start, start + state.perPage);
  const d = I18N[state.lang];

  $('#table155-body').innerHTML = slice.length
    ? slice.map((c) => {
        const over = c.z > state.L;
        const cls = c.isIDR ? 'is-idr' : state.highlightSet?.has(c.code) ? 'is-asean' : '';
        const statusBadge = over
          ? `<span class="badge badge-alert">${d.statusUcl}</span>`
          : c.z < -state.L
            ? `<span class="badge badge-ok">${d.statusLcl}</span>`
            : `<span class="badge badge-neutral">${d.statusIn}</span>`;
        const provBadge = c.provenance === 'paper'
          ? `<span class="badge badge-paper">${d.provPaper}</span>`
          : `<span class="badge badge-recon">${d.provRecon}</span>`;
        return `<tr class="${cls}">
          <td class="tabular">${c.rank}</td>
          <td>${c.code}</td>
          <td>${c.country}</td>
          <td class="muted">${c.region}</td>
          <td class="tabular">${fmtNum(c.z, c.provenance === 'paper' ? 5 : 3)}</td>
          <td>${statusBadge}</td>
          <td>${provBadge}</td>
        </tr>`;
      }).join('')
    : `<tr><td colspan="7" class="muted" style="text-align:center;padding:16px">${state.lang === 'id' ? 'Tidak ada hasil cocok.' : 'No matching currencies.'}</td></tr>`;

  $('#page-info').textContent = state.lang === 'id'
    ? `Menampilkan ${rows.length ? start + 1 : 0}–${Math.min(start + state.perPage, rows.length)} dari ${rows.length} (hal. ${state.page}/${totalPages})`
    : `Showing ${rows.length ? start + 1 : 0}–${Math.min(start + state.perPage, rows.length)} of ${rows.length} (page ${state.page}/${totalPages})`;
  $('#page-prev').disabled = state.page <= 1;
  $('#page-next').disabled = state.page >= totalPages;
}

function drawYearly() {
  if (!state.yearly) return;
  renderYearlyChart($('#yearly-chart'), state.yearly.years, state.L, state.lang);
  const d = I18N[state.lang];
  $('#yearly-cards').innerHTML = state.yearly.years.map((y) => {
    const over = y.idrZ > state.L;
    return `<div class="year-card${over ? ' is-breach' : ''}">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
        <span class="year-card-yr tabular">${y.year}</span>
        <span class="badge ${y.provenance === 'paper' ? 'badge-paper' : 'badge-recon'}">${y.provenance === 'paper' ? d.provPaper : d.provRecon}</span>
      </div>
      <div class="year-card-z tabular" style="color:${over ? 'var(--ucl)' : 'var(--idr)'}">${y.idrZ > 0 ? '+' : ''}${fmtNum(y.idrZ, 2)}σ</div>
      <div class="small" style="font-weight:600">${state.lang === 'id' ? y.regimeId : y.regimeEn}</div>
      <p class="small muted" style="margin:0">${state.lang === 'id' ? y.summaryId : y.summaryEn}</p>
    </div>`;
  }).join('');
}

function drawSdr() {
  if (!state.meta) return;
  renderSdrBasketChart($('#sdr-chart'), state.meta.sdrBasket, state.lang);
}

function renderSimKpis() {
  if (!state.stage1 || !state.stage2) return;
  const lim = state.stage1.limits[String(state.L)] || state.stage1.limits['2'];
  const nUcl155 = state.stage2.currencies.filter((c) => c.z > state.L).length;
  const idrOver = state.stage2.idrZ > state.L;
  const pct = twoSidedPct(state.L);
  $('#sim-kpis').innerHTML = `
    <div class="kpi-card">
      <div class="kpi-label">${state.lang === 'id' ? 'Cakupan normal (2 sisi)' : 'Normal coverage (2-sided)'}</div>
      <div class="kpi-value tabular">${fmtNum(pct, 1)}%</div>
      <div class="kpi-note">L = ${fmtNum(state.L, 1)} (±${fmtNum(state.L, 1)}σ)</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">${state.lang === 'id' ? 'UCL Tahap 1 (IDR/SDR)' : 'Stage 1 UCL (IDR/SDR)'}</div>
      <div class="kpi-value tabular">Rp ${fmtNum(lim.ucl, 0)}</div>
      <div class="kpi-note">Apr 2026: Rp 23.757</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">${state.lang === 'id' ? 'Mata uang > UCL (155 FX)' : 'Currencies > UCL (155 FX)'}</div>
      <div class="kpi-value tabular">${nUcl155}</div>
      <div class="kpi-note">${state.lang === 'id' ? 'dari 155 mata uang' : 'out of 155 currencies'}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Status IDR (+2,52σ)</div>
      <div class="kpi-value ${idrOver ? 'is-alert' : 'is-idr'}">${idrOver ? (state.lang === 'id' ? '> UCL' : '> UCL') : (state.lang === 'id' ? 'Tertutupi' : 'Masked')}</div>
      <div class="kpi-note">${idrOver ? (state.lang === 'id' ? 'Terdeteksi sebagai anomali' : 'Flagged as out of control') : (state.lang === 'id' ? 'Di dalam batas lebar' : 'Inside widened limit')}</div>
    </div>`;
}

function renderMetaSections() {
  if (!state.meta) return;
  $('#refs-list').innerHTML = state.meta.references.map((r) => `<li>${r.replace(/^\[\d+\]\s*/, '')}</li>`).join('');
  updateCitation();
}

function updateCitation() {
  const apa = 'Hidayat, Y., Fadani, R. I., Pradana, G. A., Immanuel, F. C., Alfarizi, M. F., Fitria, G., Doelah, N. J., Haq, A. S., Anwar, N. T. A., Nailah, S. Q., Amalia, N., Salwadifina, F., Mauludina, N. S., Manggala, M. F. A., Ghazy, B. S., Pratiwi, R. D., & Sejati, K. P. S. (2026). Analisis Performa Rupiah Terhadap Mata Uang Global Menggunakan X̄ Control Chart. Seminar Nasional Statistika Aktuaria V (2026). ISSN 2087-2590 / 2599-2546. Departemen Statistika FMIPA, Universitas Padjadjaran.';
  const bib = `@inproceedings{hidayat2026rupiah,\n  author = {Hidayat, Yuyun and Fadani, Rayyan Ilyas and Pradana, Gregorius Adiyatma and Immanuel, Febrianggi Caesar and Alfarizi, Muhamad Fadhli and others},\n  title = {Analisis Performa Rupiah Terhadap Mata Uang Global Menggunakan X-Bar Control Chart},\n  booktitle = {Seminar Nasional Statistika Aktuaria V (2026)},\n  year = {2026},\n  publisher = {Departemen Statistika FMIPA, Universitas Padjadjaran},\n  issn = {2087-2590}\n}`;
  $('#cite-output').textContent = state.citeFmt === 'apa' ? apa : bib;
}

/* ---------- CSV Download ---------- */
function downloadCsv(rows, headers, filename) {
  const lines = [headers.join(','), ...rows.map((r) => headers.map((h) => JSON.stringify(r[h] ?? '')).join(','))];
  const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ---------- Opt-in Globe Guard ---------- */
function canLoadGlobe() {
  const wide = window.innerWidth >= 960;
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lowMem = Boolean(navigator.deviceMemory && navigator.deviceMemory <= 2);
  return wide && !saveData && !reduced && !lowMem;
}

/* ---------- Hash Deep Links ---------- */
function applyHash() {
  const h = window.location.hash.toLowerCase();
  if (h === '#asean') {
    state.highlightSet = new Set(ASEAN_CODES);
    state.region = 'ASEAN';
    $('#filter-region').value = 'ASEAN';
    $('#preset-asean').setAttribute('aria-pressed', 'true');
    $('#preset-idr').setAttribute('aria-pressed', 'false');
    state.page = 1;
    ensureSectionData('stage2').then(() => {
      drawStage2();
      renderTable155();
      document.getElementById('tahap-2')?.scrollIntoView({ behavior: 'smooth' });
    });
  } else if (h === '#idr') {
    state.highlightSet = new Set(['IDR']);
    state.region = 'all';
    $('#filter-region').value = 'all';
    $('#preset-idr').setAttribute('aria-pressed', 'true');
    $('#preset-asean').setAttribute('aria-pressed', 'false');
    ensureSectionData('stage2').then(() => {
      drawStage2();
      renderTable155();
      document.getElementById('tahap-2')?.scrollIntoView({ behavior: 'smooth' });
    });
  }
}

async function ensureSectionData(kind) {
  if (kind === 'stage1' && !state.stage1) {
    state.stage1 = await loadJson('stage1_idr.json');
    drawStage1();
    renderSimKpis();
  }
  if (kind === 'stage2' && !state.stage2) {
    state.stage2 = await loadJson('stage2_155.json');
    drawStage2();
    renderTable155();
    renderSimKpis();
  }
  if (kind === 'yearly' && !state.yearly) {
    state.yearly = await loadJson('yearly_2022_2026.json');
    drawYearly();
  }
  if (kind === 'meta' && !state.meta) {
    state.meta = await loadJson('meta.json');
    drawSdr();
    renderMetaSections();
  }
}

/* ---------- Init ---------- */
function init() {
  try {
    const savedLang = localStorage.getItem('ro-lang');
    if (savedLang === 'en' || savedLang === 'id') state.lang = savedLang;
  } catch (_) {}

  // Header controls
  $('#lang-toggle').addEventListener('click', () => applyLang(state.lang === 'id' ? 'en' : 'id'));
  $('#theme-toggle').addEventListener('click', toggleTheme);

  // Glossary buttons
  const gPanel = $('#glossary-panel');
  $$('.glossary-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await ensureSectionData('meta');
      const term = btn.dataset.term;
      const entry = state.meta?.glossary[term];
      if (!entry) return;
      gPanel.hidden = false;
      gPanel.innerHTML = `<strong>${term}:</strong> ${entry[state.lang]} <button type="button" class="ctrl-btn" style="min-height:32px;padding:0 8px;margin-left:8px" id="gloss-close">×</button>`;
      $('#gloss-close').addEventListener('click', () => { gPanel.hidden = true; });
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') gPanel.hidden = true;
  });

  // L sensitivity buttons
  $$('.l-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      state.L = Number(btn.dataset.l);
      $$('.l-btn').forEach((b) => {
        const act = b === btn;
        b.classList.toggle('active', act);
        b.setAttribute('aria-pressed', String(act));
      });
      await Promise.all([ensureSectionData('stage1'), ensureSectionData('stage2'), ensureSectionData('yearly')]);
      drawStage1();
      drawStage2();
      drawYearly();
      renderTable155();
      renderSimKpis();
    });
  });

  // Presets & hash deep links
  $('#preset-idr').addEventListener('click', () => {
    if (state.highlightSet?.size === 1 && state.highlightSet.has('IDR')) {
      state.highlightSet = null;
      $('#preset-idr').setAttribute('aria-pressed', 'false');
    } else {
      state.highlightSet = new Set(['IDR']);
      state.region = 'all';
      $('#filter-region').value = 'all';
      $('#preset-idr').setAttribute('aria-pressed', 'true');
      $('#preset-asean').setAttribute('aria-pressed', 'false');
      history.replaceState(null, '', '#idr');
    }
    drawStage2();
    renderTable155();
  });

  $('#preset-asean').addEventListener('click', () => {
    if (state.region === 'ASEAN') {
      state.highlightSet = null;
      state.region = 'all';
      $('#filter-region').value = 'all';
      $('#preset-asean').setAttribute('aria-pressed', 'false');
    } else {
      state.highlightSet = new Set(ASEAN_CODES);
      state.region = 'ASEAN';
      $('#filter-region').value = 'ASEAN';
      $('#preset-asean').setAttribute('aria-pressed', 'true');
      $('#preset-idr').setAttribute('aria-pressed', 'false');
      history.replaceState(null, '', '#asean');
    }
    state.page = 1;
    drawStage2();
    renderTable155();
  });

  // Opt-in desktop-only globe
  const globeBtn = $('#toggle-globe');
  const globePanel = $('#globe-optin-panel');
  if (!canLoadGlobe()) {
    globeBtn.disabled = true;
    globeBtn.title = I18N[state.lang].globeDisabled;
    globeBtn.style.opacity = '0.5';
  }
  globeBtn.addEventListener('click', async () => {
    if (!canLoadGlobe()) {
      $('#globe-status-msg').textContent = I18N[state.lang].globeDisabled;
      return;
    }
    await ensureSectionData('stage2');
    globePanel.hidden = false;
    if (!state.globeInst) {
      const mod = await import('./globe-optin.js');
      state.globeInst = mod.mountOptInGlobe($('#globe-mount'), state.stage2.currencies, state.L);
    }
    globePanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  $('#close-globe').addEventListener('click', () => {
    state.globeInst?.destroy();
    state.globeInst = null;
    globePanel.hidden = true;
  });

  // Table search (debounced 150ms), filters, sort, pagination
  let tDeb;
  $('#filter-search').addEventListener('input', (e) => {
    clearTimeout(tDeb);
    tDeb = setTimeout(() => { state.search = e.target.value; state.page = 1; renderTable155(); }, 150);
  });
  $('#filter-region').addEventListener('change', (e) => {
    state.region = e.target.value;
    state.highlightSet = state.region === 'ASEAN' ? new Set(ASEAN_CODES) : null;
    state.page = 1;
    drawStage2();
    renderTable155();
  });
  $('#filter-status').addEventListener('change', (e) => { state.status = e.target.value; state.page = 1; renderTable155(); });
  $$('th button[data-sort]').forEach((b) => {
    b.addEventListener('click', () => {
      const k = b.dataset.sort;
      if (state.sortKey === k) state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
      else { state.sortKey = k; state.sortDir = k === 'z' ? 'desc' : 'asc'; }
      renderTable155();
    });
  });
  $('#page-prev').addEventListener('click', () => { if (state.page > 1) { state.page--; renderTable155(); } });
  $('#page-next').addEventListener('click', () => { state.page++; renderTable155(); });

  // Downloads
  $('#s1-dl-svg').addEventListener('click', () => exportSvg($('#stage1-chart svg'), 'tahap1-idr-sdr.svg'));
  $('#s1-dl-png').addEventListener('click', () => exportPng($('#stage1-chart svg'), 'tahap1-idr-sdr.png'));
  $('#s1-dl-csv').addEventListener('click', () => state.stage1 && downloadCsv(state.stage1.series, ['date', 'idr', 'usd', 'eur', 'provenance'], 'stage1_idr_61m.csv'));
  $('#s2-dl-svg').addEventListener('click', () => exportSvg($('#stage2-dotplot svg'), 'tahap2-155-zscore.svg'));
  $('#s2-dl-png').addEventListener('click', () => exportPng($('#stage2-dotplot svg'), 'tahap2-155-zscore.png'));
  $('#s2-dl-csv').addEventListener('click', () => state.stage2 && downloadCsv(state.stage2.currencies, ['rank', 'code', 'country', 'region', 'z', 'provenance'], 'stage2_155_currencies.csv'));
  $('#s2-dl-json').addEventListener('click', () => {
    if (!state.stage2) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify(state.stage2, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = 'stage2_155.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  // Citation switcher & copy
  $('#cite-apa-btn').addEventListener('click', () => {
    state.citeFmt = 'apa';
    $('#cite-apa-btn').classList.add('active'); $('#cite-apa-btn').setAttribute('aria-pressed', 'true');
    $('#cite-bib-btn').classList.remove('active'); $('#cite-bib-btn').setAttribute('aria-pressed', 'false');
    updateCitation();
  });
  $('#cite-bib-btn').addEventListener('click', () => {
    state.citeFmt = 'bib';
    $('#cite-bib-btn').classList.add('active'); $('#cite-bib-btn').setAttribute('aria-pressed', 'true');
    $('#cite-apa-btn').classList.remove('active'); $('#cite-apa-btn').setAttribute('aria-pressed', 'false');
    updateCitation();
  });
  $('#cite-copy-btn').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('#cite-output').textContent);
      $('#cite-status').textContent = I18N[state.lang].copied;
      setTimeout(() => { $('#cite-status').textContent = ''; }, 2000);
    } catch (_) {}
  });

  // Lazy-load JSON per section via IntersectionObserver
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const id = en.target.id;
      if (id === 'tahap-1') ensureSectionData('stage1');
      if (id === 'tahap-2') ensureSectionData('stage2');
      if (id === 'perkembangan') ensureSectionData('yearly');
      if (id === 'sensitivitas-l') { ensureSectionData('stage1'); ensureSectionData('stage2'); }
      if (id === 'konteks-makro' || id === 'makalah') ensureSectionData('meta');
    });
  }, { rootMargin: '250px' });
  ['tahap-1', 'tahap-2', 'perkembangan', 'sensitivitas-l', 'konteks-makro', 'makalah'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) io.observe(el);
  });

  // Preload initial language + citation text
  applyLang(state.lang);
  updateCitation();
  // Kick off stage1 & meta eagerly after paint so charts feel immediate
  setTimeout(() => { ensureSectionData('stage1'); ensureSectionData('meta'); }, 0);
  if (window.location.hash) applyHash();
  window.addEventListener('hashchange', applyHash);
}

document.addEventListener('DOMContentLoaded', init);
