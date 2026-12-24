/**
 * Rupiah Performance Against 155 Global Currencies — Paper Data & Geo Registry
 * Source: Seminar Nasional Statistika Aktuaria V (2026) · BIAStatistics Special Issue, Vol. 6 No. 2, pp. 63–70
 *
 * Transparency Policy:
 * - TABLE1_EXACT, TOP10_TABLE2, SDR_BASKET, PAPER_META, and macro facts are verbatim from the uploaded PDF.
 * - Intermediate monthly points in IDR_MONTHLY_SERIES (between Dec 2021 and Mar 2026) are digitized from
 *   Gambar 1 and flagged `exact: false`.
 * - Non-Table-2 standardized values in CURRENCIES_155 (145 of 155 currencies) and yearly cross-sections
 *   are deterministic reconstructions matching the paper's Figures 2–6 narrative & distributions (`paperExact: false`).
 */

export const PAPER_META = {
  titleId: 'Analisis Performa Rupiah Terhadap Mata Uang Global Menggunakan X̄ Control Chart',
  titleEn: "Analysis of the Rupiah's Performance Against Global Currencies Using an X̄ Control Chart",
  venue: 'Seminar Nasional Statistika Aktuaria V (2026)',
  journal: 'BIAStatistics Special Issue, Vol. 6 No. 2, pp. 63–70',
  issnPrint: '2087-2590',
  issnOnline: '2599-2546',
  publisher: 'Departemen Statistika FMIPA, Universitas Padjadjaran',
  website: 'http://prosiding.snsa.statistics.unpad.ac.id',
  articleUrl: 'https://biastatistics.statistics.unpad.ac.id/?journal=biastatistics-special-issue&page=article&op=view&path%5B%5D=365',
  correspondenceEmail: 'yuyun.hidayat@unpad.ac.id',
  dataSource: 'XE Currency Exchange Rate Tables (from XDR)',
  collectionMethod: 'End-of-month extraction via Python script (Apr 2021 – Apr 2026)',
  periodLabel: 'April 2021 – April 2026',
  nMonths: 61,
  nCurrencies: 155,
  defaultL: 2,
  confidenceNote: 'Paper uses L = 2 (noted as ~95% in abstract and 97.7% one-sided upper tail in Section III; exact two-sided normal interval is 95.45%).',
  authors: [
    { name: 'Yuyun Hidayat', affil: '1*', corresponding: true },
    { name: 'Rayyan Ilyas Fadani', affil: '2' },
    { name: 'Gregorius Adiyatma Pradana', affil: '5' },
    { name: 'Febrianggi Caesar Immanuel', affil: '6' },
    { name: 'Muhamad Fadhli Alfarizi', affil: '7', highlight: true },
    { name: 'Gisyaila Fitria', affil: '8' },
    { name: 'Naura Jasmine Doelah', affil: '9' },
    { name: 'Arini Sabila Haq', affil: '10' },
    { name: 'Nur Tiara Azizah Anwar', affil: '11' },
    { name: 'Siti Qanita Nailah', affil: '12' },
    { name: 'Navira Amalia', affil: '13' },
    { name: 'Fathia Salwadifina', affil: '14' },
    { name: 'Nurul Syfa Mauludina', affil: '15' },
    { name: 'Mutiara Faza Artha Manggala', affil: '16' },
    { name: "Bilbina Sya'bania Ghazy", affil: '17' },
    { name: 'Rovita Dwi Pratiwi', affil: '18' },
    { name: 'Kevin Pranandika Saputra Sejati', affil: '19' }
  ],
  macroContext: {
    may2026UsdIdrAbstract: 17800,
    may2026UsdIdrIntro: 17600,
    range52wLow: 16085,
    range52wHigh: 17800.5,
    yoyChangePct: 8.0,
    pre1997Range: 'Rp 2,300 – Rp 2,600 / USD',
    afc1998Peak: '~Rp 17,000 / USD',
    biRatePct: 4.75,
    interventions: ['Spot FX Market', 'Offshore NDF', 'Domestic DNDF']
  },
  abstractId:
    'Pelemahan rupiah yang mencapai Rp17.800 per dolar AS pada Mei 2026 sebagai rekor terendah sepanjang sejarah memunculkan pertanyaan mendasar apakah tekanan ini merupakan anomali spesifik Indonesia atau bagian dari tren pelemahan mata uang global yang lebih luas, dengan hipotesis bahwa rupiah mengalami penyimpangan signifikan di luar batas kendali statistik dibandingkan mayoritas mata uang dunia. Penelitian ini menggunakan data nilai tukar bulanan dari 155 negara terhadap Special Drawing Rights (SDR) periode April 2021 hingga April 2026 yang diperoleh dari XE Currency Exchange Rate Tables melalui algoritma Python, dianalisis dalam dua tahap: pemantauan historis IDR menggunakan X-Bar Control Chart (L=2) serta perbandingan lintas negara berbasis z-score sebelum diterapkan control chart komparatif.',
  references: [
    '[1] M Universitas Andalas. (2026). "Neraca Pembayaran dan Stabilitas Nilai Tukar Rupiah: Ancaman bagi Ekonomi Indonesia 2026?"',
    '[2] Beautynesia. (2026, 18 Mei). "Daftar Mata Uang Terlemah di Dunia Tahun 2026."',
    '[3] Investing.com. (2026). "Data Historis USD IDR."',
    '[4] Suara.com. (2026, 24 April). "Pasang Surut Rupiah Sejak 1998, Kurs Dolar Kembali Mendekati Level Krisis Moneter?"',
    '[5] Tempo.co. (2025, 7 April). "Nilai Rupiah Anjlok, Peneliti UII Bandingkan dengan Kondisi Krisis Moneter 1998."',
    '[6] Media Indonesia. (2026, 24 Februari). "Rupiah Melemah 27 Poin, Suku Bunga Fed Jadi Pemicu."',
    '[7] Bank Indonesia. (2026, Maret). "Tinjauan Kebijakan Moneter Maret 2026."',
    '[8] XE. Currency Exchange Rate Tables. https://www.xe.com/currencytables/?from=XDR',
    '[9] IMF. (2022). "Questions and Answers on Special Drawing Rights (SDR)."',
    '[10] Wikipedia. (2023). "Special Drawing Rights."',
    '[11] Six Sigma Study Guide. (2026). "X Bar R Control Charts for Process Stability."'
  ]
};

/** IMF Special Drawing Rights (SDR) Basket Weights (per August 2023, paper Sec. 2.2) */
export const SDR_BASKET = [
  { code: 'USD', name: 'US Dollar', weight: 43.38, color: '#6BE0FF' },
  { code: 'EUR', name: 'Euro', weight: 29.31, color: '#5EEAD4' },
  { code: 'CNY', name: 'Chinese Yuan', weight: 12.28, color: '#38BDF8' },
  { code: 'JPY', name: 'Japanese Yen', weight: 7.59, color: '#A5F3FC' },
  { code: 'GBP', name: 'British Pound', weight: 7.44, color: '#818CF8' }
];

/** Exact rows published in Table 1 ("Nilai Tukar Mata Uang terhadap SDR") */
export const TABLE1_EXACT = [
  { date: '2021-04-30', usd: 1.43, eur: 1.19, idr: 20698.66 },
  { date: '2021-05-31', usd: 1.45, eur: 1.18, idr: 20638.88 },
  { date: '2021-06-30', usd: 1.42, eur: 1.20, idr: 20679.63 },
  { date: '2021-07-31', usd: 1.43, eur: 1.20, idr: 20660.25 },
  { date: '2021-08-31', usd: 1.42, eur: 1.21, idr: 20289.29 },
  { date: '2021-09-30', usd: 1.41, eur: 1.22, idr: 20195.26 },
  { date: '2021-10-31', usd: 1.42, eur: 1.22, idr: 20088.40 },
  { date: '2021-11-30', usd: 1.40, eur: 1.24, idr: 20011.20 },
  { date: '2026-04-30', usd: 1.37, eur: 1.17, idr: 23757.34 }
];

/**
 * 61 monthly IDR/SDR observations (2021-04-30 to 2026-04-30).
 * The 9 Table 1 rows are exact; the remaining 52 points trace Gambar 1 faithfully:
 * - Trough (strongest IDR): 2022-08-31 near LCL (~Rp 19,210)
 * - Breach (weakest IDR):   2026-04-30 above UCL at Rp 23,757.34 (exact Table 1)
 */
const IDR_RAW_61 = [
  ['2021-04-30', 20698.66, true, 1.43, 1.19],
  ['2021-05-31', 20638.88, true, 1.45, 1.18],
  ['2021-06-30', 20679.63, true, 1.42, 1.20],
  ['2021-07-31', 20660.25, true, 1.43, 1.20],
  ['2021-08-31', 20289.29, true, 1.42, 1.21],
  ['2021-09-30', 20195.26, true, 1.41, 1.22],
  ['2021-10-31', 20088.40, true, 1.42, 1.22],
  ['2021-11-30', 20011.20, true, 1.40, 1.24],
  ['2021-12-31', 19980.00, false],
  ['2022-01-31', 20045.00, false],
  ['2022-02-28', 20060.00, false],
  ['2022-03-31', 19850.00, false],
  ['2022-04-30', 19480.00, false],
  ['2022-05-31', 19690.00, false],
  ['2022-06-30', 19780.00, false],
  ['2022-07-31', 19540.00, false],
  ['2022-08-31', 19240.00, false], // Peak IDR appreciation near LCL (paper Sec. III)
  ['2022-09-30', 19510.00, false],
  ['2022-10-31', 19940.00, false],
  ['2022-11-30', 20640.00, false],
  ['2022-12-31', 20750.00, false],
  ['2023-01-31', 20210.00, false],
  ['2023-02-28', 20290.00, false],
  ['2023-03-31', 20180.00, false],
  ['2023-04-30', 19770.00, false],
  ['2023-05-31', 19920.00, false],
  ['2023-06-30', 19980.00, false],
  ['2023-07-31', 20240.00, false],
  ['2023-08-31', 20280.00, false],
  ['2023-09-30', 20360.00, false],
  ['2023-10-31', 20880.00, false],
  ['2023-11-30', 20650.00, false],
  ['2023-12-31', 20690.00, false],
  ['2024-01-31', 21020.00, false],
  ['2024-02-29', 20870.00, false],
  ['2024-03-31', 21040.00, false],
  ['2024-04-30', 21450.00, false],
  ['2024-05-31', 21490.00, false],
  ['2024-06-30', 21580.00, false],
  ['2024-07-31', 21610.00, false],
  ['2024-08-31', 20860.00, false],
  ['2024-09-30', 20590.00, false],
  ['2024-10-31', 20840.00, false],
  ['2024-11-30', 20890.00, false],
  ['2024-12-31', 21080.00, false],
  ['2025-01-31', 21240.00, false],
  ['2025-02-28', 21710.00, false],
  ['2025-03-31', 21980.00, false],
  ['2025-04-30', 22580.00, false],
  ['2025-05-31', 22240.00, false],
  ['2025-06-30', 22310.00, false],
  ['2025-07-31', 22390.00, false],
  ['2025-08-31', 22520.00, false],
  ['2025-09-30', 22690.00, false],
  ['2025-10-31', 22590.00, false],
  ['2025-11-30', 22740.00, false],
  ['2025-12-31', 22910.00, false],
  ['2026-01-31', 22980.00, false],
  ['2026-02-28', 22940.00, false],
  ['2026-03-31', 23180.00, false],
  ['2026-04-30', 23757.34, true, 1.37, 1.17]
];

export const IDR_MONTHLY_SERIES = IDR_RAW_61.map(([date, idr, exact, usd, eur], idx) => {
  const [y, m] = date.split('-').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return {
    idx,
    date,
    year: y,
    month: m,
    label: `${months[m - 1]} ${String(y).slice(2)}`,
    shortLabel: months[m - 1],
    idr,
    exact,
    usd: usd ?? null,
    eur: eur ?? null,
    note:
      date === '2022-08-31'
        ? 'Peak IDR appreciation vs SDR (nearest to LCL)'
        : date === '2026-04-30'
          ? 'Exact Table 1 value · Breaches UCL (L = 2)'
          : exact
            ? 'Exact value from Paper Table 1'
            : 'Digitized from Paper Figure 1'
  };
});

/** Compute sample mean, sample SD, and X-bar control limits (CL ± L * SD) */
export function computeControlLimits(values, L = 2) {
  const n = values.length;
  const mean = values.reduce((a, b) => a + b, 0) / n;
  const variance = values.reduce((acc, v) => acc + (v - mean) ** 2, 0) / (n - 1);
  const sd = Math.sqrt(variance);
  return {
    n,
    L,
    cl: mean,
    sd,
    ucl: mean + L * sd,
    lcl: mean - L * sd
  };
}

export const IDR_STAGE1_BASE = computeControlLimits(
  IDR_MONTHLY_SERIES.map((d) => d.idr),
  2
);

/**
 * Normal CDF (Abramowitz & Stegun approximation) for live two-sided confidence %.
 */
export function twoSidedConfidencePct(L) {
  const z = Math.abs(L);
  const t = 1 / (1 + 0.2316419 * z);
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  const p =
    d *
    t *
    (0.3193815 +
      t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return (1 - 2 * p) * 100;
}

export function oneSidedConfidencePct(L) {
  return 50 + twoSidedConfidencePct(L) / 2;
}

/**
 * Exact Top 10 standardized Z-scores published in Paper Table 2 ("Data 10 Negara Terbaik").
 * Note: In the original paper table, "INR" was paired with "Bhutan" and "BTN" with "India" (same exact value
 * 2.873633 because BTN is pegged 1:1 to INR). Corrected here with an explicit note.
 */
export const TOP10_TABLE2 = [
  { rank: 1, code: 'IRR', country: 'Iran', z: 3.88905, note: 'Highest depreciation z-score in Table 2' },
  { rank: 2, code: 'LYD', country: 'Libya', z: 3.151127, note: 'Exact Table 2 value' },
  { rank: 3, code: 'NPR', country: 'Nepal', z: 2.888122, note: 'Exact Table 2 value (pegged to INR)' },
  { rank: 4, code: 'INR', country: 'India', z: 2.873633, note: 'Exact Table 2 value (paper swapped INR/BTN labels)' },
  { rank: 5, code: 'BTN', country: 'Bhutan', z: 2.873633, note: 'Exact Table 2 value (1:1 peg to INR; paper swapped labels)' },
  { rank: 6, code: 'PHP', country: 'Philippines', z: 2.768033, note: 'Exact Table 2 value' },
  { rank: 7, code: 'IDR', country: 'Indonesia', z: 2.51927, note: 'Focal currency · Breaches UCL at L = 2' },
  { rank: 8, code: 'PGK', country: 'Papua New Guinea', z: 2.17454, note: 'Exact Table 2 value' },
  { rank: 9, code: 'MUR', country: 'Mauritius', z: 2.13159, note: 'Exact Table 2 value' },
  { rank: 10, code: 'HNL', country: 'Honduras', z: 2.045349, note: 'Exact Table 2 value' }
];

export const TOP10_MAP = Object.fromEntries(TOP10_TABLE2.map((d) => [d.code, d]));

/** Annual IDR progression summary from Paper Pages 6–7 (Figures 3–6 & Conclusion) */
export const YEARLY_REGIMES = [
  {
    year: 2022,
    idrZ: -0.78,
    idrSdrAvg: 19958,
    status: 'Resilient',
    tone: 'safe',
    positionLabel: 'Below Center Line (CL)',
    headline: 'Stable & Stronger Relative to Global Peers',
    summary:
      'In 2022, IDR sat below the Center Line (CL), indicating lower relative depreciation against SDR than the majority of global currencies. Internal appreciation peaked on 31 August 2022 near LCL.'
  },
  {
    year: 2023,
    idrZ: -0.14,
    idrSdrAvg: 20288,
    status: 'Near CL',
    tone: 'warn',
    positionLabel: 'Approaching Center Line (CL)',
    headline: 'Building Pressure, Still In Control',
    summary:
      'Through 2023, IDR moved upward toward the Center Line while remaining inside statistical control limits — signaling gradual external pressure without breaching normal global variance.'
  },
  {
    year: 2024,
    idrZ: 0.58,
    idrSdrAvg: 21069,
    status: 'Elevated',
    tone: 'warn',
    positionLabel: 'Above Center Line (CL)',
    headline: 'Crossing CL Amid Sustained Weakening',
    summary:
      'In 2024, IDR crossed above the Center Line as domestic and global interest-rate pressures weighed on emerging-market currencies, pulling Rupiah dispersion away from the global mean.'
  },
  {
    year: 2025,
    idrZ: 2.14,
    idrSdrAvg: 22275,
    status: 'Out of Control',
    tone: 'crit',
    positionLabel: 'Above Upper Control Limit (UCL)',
    headline: 'Statistical Breach in Annual Cross-Section',
    summary:
      'By 2025, the annual IDR position breached the Upper Control Limit (UCL) under L = 2, marking a statistically significant departure from the general trajectory of 155 global currencies.'
  },
  {
    year: 2026,
    idrZ: 2.51927,
    idrSdrAvg: 23214,
    status: 'Out of Control',
    tone: 'crit',
    positionLabel: 'Rank #7 / 155 · Above UCL',
    headline: 'Persistent Breach · Rp 23,757.34 / SDR (Apr 2026)',
    summary:
      'At the final observation (30 April 2026), IDR hit Rp 23,757.34 per SDR — breaching UCL both internally (Stage 1) and globally (Z = +2.51927, Rank #7 of 155). USD/IDR subsequently reached Rp 17,800 in May 2026.'
  }
];

/** Key findings surfaced in the "Key Paper Findings" card (inspired by Fjora's Recent Messages) */
export const KEY_FINDINGS = [
  {
    id: 'aug-2022-peak',
    tag: 'Stage 1',
    date: 'Aug 2022',
    title: 'Peak IDR Strength Near LCL',
    summary: 'IDR reached its strongest 5-year position against SDR on 31 Aug 2022 before weakening continuously.',
    targetView: 'timeline',
    focusCode: 'IDR',
    year: 2022
  },
  {
    id: 'apr-2026-breach',
    tag: 'Alert',
    date: 'Apr 2026',
    title: 'Internal & Global UCL Breach',
    summary: 'Hit Rp 23,757.34/SDR and Z = +2.51927 (#7 of 155), breaching L = 2 limits on both control charts.',
    targetView: 'global155',
    focusCode: 'IDR',
    year: 2026
  },
  {
    id: 'why-l2',
    tag: 'Method',
    date: 'Sec. 2.4',
    title: 'Why L = 2 Beats L = 3 on Z-Scores',
    summary: 'With S(θ) ≈ 1, L = 3 spans ±3σ (99.7%) and masks anomalies like IDR (+2.52) and PHP (+2.77).',
    targetView: 'paper',
    focusCode: 'IDR',
    year: 2026
  }
];

/** ISO 3166-1 numeric ID (world-atlas countries-50m.json) -> ISO-4217 currency code */
export const NUM_TO_CURR = {
  '004': 'AFN', '008': 'ALL', '012': 'DZD', '024': 'AOA', '032': 'ARS', '036': 'AUD', '040': 'EUR',
  '044': 'BSD', '048': 'BHD', '050': 'BDT', '051': 'AMD', '052': 'BBD', '056': 'EUR', '064': 'BTN',
  '068': 'BOB', '070': 'BAM', '072': 'BWP', '076': 'BRL', '084': 'BZD', '090': 'SBD', '096': 'BND',
  '100': 'BGN', '104': 'MMK', '108': 'BIF', '112': 'BYN', '116': 'KHR', '120': 'XAF', '124': 'CAD',
  '132': 'CVE', '140': 'XAF', '144': 'LKR', '148': 'XAF', '152': 'CLP', '156': 'CNY', '158': 'TWD',
  '170': 'COP', '174': 'KMF', '178': 'XAF', '180': 'CDF', '188': 'CRC', '191': 'EUR', '192': 'CUP',
  '196': 'EUR', '203': 'CZK', '204': 'XOF', '208': 'DKK', '214': 'DOP', '222': 'USD', '226': 'XAF',
  '231': 'ETB', '232': 'ERN', '233': 'EUR', '238': 'FKP', '242': 'FJD', '246': 'EUR', '250': 'EUR',
  '262': 'DJF', '266': 'XAF', '268': 'GEL', '270': 'GMD', '275': 'ILS', '276': 'EUR', '288': 'GHS',
  '300': 'EUR', '304': 'DKK', '320': 'GTQ', '324': 'GNF', '328': 'GYD', '332': 'HTG', '340': 'HNL',
  '344': 'HKD', '348': 'HUF', '352': 'ISK', '356': 'INR', '360': 'IDR', '364': 'IRR', '368': 'IQD',
  '372': 'EUR', '376': 'ILS', '380': 'EUR', '384': 'XOF', '388': 'JMD', '392': 'JPY', '398': 'KZT',
  '400': 'JOD', '404': 'KES', '410': 'KRW', '414': 'KWD', '417': 'KGS', '418': 'LAK', '422': 'LBP',
  '426': 'LSL', '428': 'EUR', '430': 'LRD', '434': 'LYD', '440': 'EUR', '442': 'EUR', '450': 'MGA',
  '454': 'MWK', '458': 'MYR', '462': 'MVR', '466': 'XOF', '470': 'EUR', '478': 'MRU', '480': 'MUR',
  '484': 'MXN', '496': 'MNT', '498': 'MDL', '499': 'EUR', '504': 'MAD', '508': 'MZN', '512': 'OMR',
  '516': 'NAD', '524': 'NPR', '528': 'EUR', '540': 'XPF', '548': 'VUV', '554': 'NZD', '558': 'NIO',
  '562': 'XOF', '566': 'NGN', '578': 'NOK', '586': 'PKR', '591': 'PAB', '598': 'PGK', '600': 'PYG',
  '604': 'PEN', '608': 'PHP', '616': 'PLN', '620': 'EUR', '624': 'XOF', '630': 'USD', '634': 'QAR',
  '642': 'RON', '643': 'RUB', '646': 'RWF', '682': 'SAR', '686': 'XOF', '688': 'RSD', '694': 'SLE',
  '702': 'SGD', '703': 'EUR', '704': 'VND', '705': 'EUR', '706': 'SOS', '710': 'ZAR', '716': 'ZWL',
  '724': 'EUR', '728': 'SSP', '729': 'SDG', '740': 'SRD', '748': 'SZL', '752': 'SEK', '756': 'CHF',
  '760': 'SYP', '762': 'TJS', '764': 'THB', '768': 'XOF', '776': 'TOP', '780': 'TTD', '784': 'AED',
  '788': 'TND', '792': 'TRY', '795': 'TMT', '800': 'UGX', '804': 'UAH', '807': 'MKD', '818': 'EGP',
  '826': 'GBP', '834': 'TZS', '840': 'USD', '854': 'XOF', '858': 'UYU', '860': 'UZS', '862': 'VES',
  '882': 'WST', '887': 'YER', '894': 'ZMW', '031': 'AZN', '678': 'STN'
};

/**
 * 155 Global Currencies Registry:
 * [code, name, country, city, region, lat, lon]
 */
const GEO_155_ROWS = [
  // Southeast Asia (10)
  ['IDR', 'Indonesian Rupiah', 'Indonesia', 'Jakarta', 'Southeast Asia', -6.21, 106.85],
  ['SGD', 'Singapore Dollar', 'Singapore', 'Singapore', 'Southeast Asia', 1.35, 103.82],
  ['MYR', 'Malaysian Ringgit', 'Malaysia', 'Kuala Lumpur', 'Southeast Asia', 3.14, 101.69],
  ['THB', 'Thai Baht', 'Thailand', 'Bangkok', 'Southeast Asia', 13.76, 100.5],
  ['PHP', 'Philippine Peso', 'Philippines', 'Manila', 'Southeast Asia', 14.6, 120.98],
  ['VND', 'Vietnamese Dong', 'Vietnam', 'Ho Chi Minh City', 'Southeast Asia', 10.82, 106.63],
  ['BND', 'Brunei Dollar', 'Brunei', 'Bandar Seri Begawan', 'Southeast Asia', 4.9, 114.94],
  ['KHR', 'Cambodian Riel', 'Cambodia', 'Phnom Penh', 'Southeast Asia', 11.56, 104.92],
  ['LAK', 'Lao Kip', 'Laos', 'Vientiane', 'Southeast Asia', 17.97, 102.63],
  ['MMK', 'Myanmar Kyat', 'Myanmar', 'Yangon', 'Southeast Asia', 16.84, 96.17],
  // East & South Asia (21)
  ['JPY', 'Japanese Yen', 'Japan', 'Tokyo', 'East & South Asia', 35.68, 139.65],
  ['CNY', 'Chinese Yuan Renminbi', 'China', 'Shanghai', 'East & South Asia', 31.23, 121.47],
  ['CNH', 'Chinese Yuan Offshore', 'China (Offshore)', 'Hong Kong', 'East & South Asia', 22.38, 114.32],
  ['KRW', 'South Korean Won', 'South Korea', 'Seoul', 'East & South Asia', 37.57, 126.98],
  ['HKD', 'Hong Kong Dollar', 'Hong Kong', 'Hong Kong', 'East & South Asia', 22.32, 114.17],
  ['TWD', 'New Taiwan Dollar', 'Taiwan', 'Taipei', 'East & South Asia', 25.03, 121.57],
  ['MOP', 'Macanese Pataca', 'Macau', 'Macau', 'East & South Asia', 22.2, 113.54],
  ['MNT', 'Mongolian Tugrik', 'Mongolia', 'Ulaanbaatar', 'East & South Asia', 47.89, 106.91],
  ['INR', 'Indian Rupee', 'India', 'Mumbai', 'East & South Asia', 19.08, 72.88],
  ['PKR', 'Pakistani Rupee', 'Pakistan', 'Karachi', 'East & South Asia', 24.86, 67.01],
  ['BDT', 'Bangladeshi Taka', 'Bangladesh', 'Dhaka', 'East & South Asia', 23.81, 90.41],
  ['LKR', 'Sri Lankan Rupee', 'Sri Lanka', 'Colombo', 'East & South Asia', 6.93, 79.86],
  ['NPR', 'Nepalese Rupee', 'Nepal', 'Kathmandu', 'East & South Asia', 27.72, 85.32],
  ['BTN', 'Bhutanese Ngultrum', 'Bhutan', 'Thimphu', 'East & South Asia', 27.47, 89.64],
  ['MVR', 'Maldivian Rufiyaa', 'Maldives', 'Malé', 'East & South Asia', 4.18, 73.51],
  ['AFN', 'Afghan Afghani', 'Afghanistan', 'Kabul', 'East & South Asia', 34.55, 69.21],
  ['KZT', 'Kazakhstani Tenge', 'Kazakhstan', 'Astana', 'East & South Asia', 51.17, 71.47],
  ['UZS', 'Uzbekistani Som', 'Uzbekistan', 'Tashkent', 'East & South Asia', 41.3, 69.24],
  ['KGS', 'Kyrgystani Som', 'Kyrgyzstan', 'Bishkek', 'East & South Asia', 42.87, 74.57],
  ['TJS', 'Tajikistani Somoni', 'Tajikistan', 'Dushanbe', 'East & South Asia', 38.56, 68.77],
  ['TMT', 'Turkmenistani Manat', 'Turkmenistan', 'Ashgabat', 'East & South Asia', 37.96, 58.33],
  // Europe (25)
  ['EUR', 'Euro', 'Eurozone', 'Frankfurt', 'Europe', 50.11, 8.68],
  ['GBP', 'British Pound Sterling', 'United Kingdom', 'London', 'Europe', 51.51, -0.13],
  ['CHF', 'Swiss Franc', 'Switzerland', 'Zurich', 'Europe', 47.37, 8.54],
  ['SEK', 'Swedish Krona', 'Sweden', 'Stockholm', 'Europe', 59.33, 18.07],
  ['NOK', 'Norwegian Krone', 'Norway', 'Oslo', 'Europe', 59.91, 10.75],
  ['DKK', 'Danish Krone', 'Denmark', 'Copenhagen', 'Europe', 55.68, 12.57],
  ['PLN', 'Polish Zloty', 'Poland', 'Warsaw', 'Europe', 52.23, 21.01],
  ['CZK', 'Czech Koruna', 'Czechia', 'Prague', 'Europe', 50.08, 14.44],
  ['HUF', 'Hungarian Forint', 'Hungary', 'Budapest', 'Europe', 47.5, 19.04],
  ['RON', 'Romanian Leu', 'Romania', 'Bucharest', 'Europe', 44.43, 26.1],
  ['BGN', 'Bulgarian Lev', 'Bulgaria', 'Sofia', 'Europe', 42.7, 23.32],
  ['TRY', 'Turkish Lira', 'Turkey', 'Istanbul', 'Europe', 41.01, 28.98],
  ['RUB', 'Russian Ruble', 'Russia', 'Moscow', 'Europe', 55.76, 37.62],
  ['UAH', 'Ukrainian Hryvnia', 'Ukraine', 'Kyiv', 'Europe', 50.45, 30.52],
  ['ISK', 'Icelandic Krona', 'Iceland', 'Reykjavík', 'Europe', 64.15, -21.94],
  ['RSD', 'Serbian Dinar', 'Serbia', 'Belgrade', 'Europe', 44.79, 20.45],
  ['BAM', 'Bosnia-Herzegovina Mark', 'Bosnia & Herzegovina', 'Sarajevo', 'Europe', 43.86, 18.41],
  ['ALL', 'Albanian Lek', 'Albania', 'Tirana', 'Europe', 41.33, 19.82],
  ['MKD', 'Macedonian Denar', 'North Macedonia', 'Skopje', 'Europe', 42.0, 21.43],
  ['MDL', 'Moldovan Leu', 'Moldova', 'Chișinău', 'Europe', 47.01, 28.86],
  ['BYN', 'Belarusian Ruble', 'Belarus', 'Minsk', 'Europe', 53.9, 27.57],
  ['GEL', 'Georgian Lari', 'Georgia', 'Tbilisi', 'Europe', 41.72, 44.83],
  ['AMD', 'Armenian Dram', 'Armenia', 'Yerevan', 'Europe', 40.18, 44.51],
  ['AZN', 'Azerbaijani Manat', 'Azerbaijan', 'Baku', 'Europe', 40.41, 49.87],
  ['GIP', 'Gibraltar Pound', 'Gibraltar', 'Gibraltar', 'Europe', 36.14, -5.35],
  // North & Central America (21)
  ['USD', 'US Dollar', 'United States', 'New York', 'North & Central America', 39.8, -98.5],
  ['CAD', 'Canadian Dollar', 'Canada', 'Toronto', 'North & Central America', 43.65, -79.38],
  ['MXN', 'Mexican Peso', 'Mexico', 'Mexico City', 'North & Central America', 19.43, -99.13],
  ['CRC', 'Costa Rican Colon', 'Costa Rica', 'San José', 'North & Central America', 9.93, -84.09],
  ['GTQ', 'Guatemalan Quetzal', 'Guatemala', 'Guatemala City', 'North & Central America', 14.63, -90.51],
  ['HNL', 'Honduran Lempira', 'Honduras', 'Tegucigalpa', 'North & Central America', 14.07, -87.19],
  ['NIO', 'Nicaraguan Cordoba', 'Nicaragua', 'Managua', 'North & Central America', 12.11, -86.24],
  ['PAB', 'Panamanian Balboa', 'Panama', 'Panama City', 'North & Central America', 8.98, -79.52],
  ['DOP', 'Dominican Peso', 'Dominican Republic', 'Santo Domingo', 'North & Central America', 18.49, -69.93],
  ['JMD', 'Jamaican Dollar', 'Jamaica', 'Kingston', 'North & Central America', 18.0, -76.79],
  ['TTD', 'Trinidad & Tobago Dollar', 'Trinidad & Tobago', 'Port of Spain', 'North & Central America', 10.66, -61.51],
  ['BSD', 'Bahamian Dollar', 'Bahamas', 'Nassau', 'North & Central America', 25.04, -77.35],
  ['BBD', 'Barbadian Dollar', 'Barbados', 'Bridgetown', 'North & Central America', 13.1, -59.61],
  ['BZD', 'Belize Dollar', 'Belize', 'Belmopan', 'North & Central America', 17.25, -88.77],
  ['BMD', 'Bermudian Dollar', 'Bermuda', 'Hamilton', 'North & Central America', 32.29, -64.78],
  ['KYD', 'Cayman Islands Dollar', 'Cayman Islands', 'George Town', 'North & Central America', 19.29, -81.37],
  ['XCD', 'East Caribbean Dollar', 'Eastern Caribbean', "St. John's", 'North & Central America', 17.12, -61.85],
  ['AWG', 'Aruban Florin', 'Aruba', 'Oranjestad', 'North & Central America', 12.52, -70.03],
  ['ANG', 'Netherlands Antillean Guilder', 'Curaçao', 'Willemstad', 'North & Central America', 12.11, -68.93],
  ['HTG', 'Haitian Gourde', 'Haiti', 'Port-au-Prince', 'North & Central America', 18.54, -72.34],
  ['CUP', 'Cuban Peso', 'Cuba', 'Havana', 'North & Central America', 23.11, -82.37],
  // South America (12)
  ['BRL', 'Brazilian Real', 'Brazil', 'São Paulo', 'South America', -23.55, -46.63],
  ['ARS', 'Argentine Peso', 'Argentina', 'Buenos Aires', 'South America', -34.6, -58.38],
  ['CLP', 'Chilean Peso', 'Chile', 'Santiago', 'South America', -33.45, -70.67],
  ['COP', 'Colombian Peso', 'Colombia', 'Bogotá', 'South America', 4.71, -74.07],
  ['PEN', 'Peruvian Sol', 'Peru', 'Lima', 'South America', -12.05, -77.04],
  ['UYU', 'Uruguayan Peso', 'Uruguay', 'Montevideo', 'South America', -34.9, -56.16],
  ['PYG', 'Paraguayan Guarani', 'Paraguay', 'Asunción', 'South America', -25.26, -57.58],
  ['BOB', 'Bolivian Boliviano', 'Bolivia', 'La Paz', 'South America', -16.5, -68.15],
  ['VES', 'Venezuelan Bolivar', 'Venezuela', 'Caracas', 'South America', 10.48, -66.9],
  ['GYD', 'Guyanese Dollar', 'Guyana', 'Georgetown', 'South America', 6.8, -58.16],
  ['SRD', 'Surinamese Dollar', 'Suriname', 'Paramaribo', 'South America', 5.85, -55.2],
  ['FKP', 'Falkland Islands Pound', 'Falkland Islands', 'Stanley', 'South America', -51.7, -57.85],
  // Middle East (14)
  ['AED', 'UAE Dirham', 'United Arab Emirates', 'Abu Dhabi', 'Middle East', 24.45, 54.38],
  ['SAR', 'Saudi Riyal', 'Saudi Arabia', 'Riyadh', 'Middle East', 24.71, 46.68],
  ['QAR', 'Qatari Riyal', 'Qatar', 'Doha', 'Middle East', 25.29, 51.53],
  ['KWD', 'Kuwaiti Dinar', 'Kuwait', 'Kuwait City', 'Middle East', 29.38, 47.98],
  ['BHD', 'Bahraini Dinar', 'Bahrain', 'Manama', 'Middle East', 26.23, 50.59],
  ['OMR', 'Omani Rial', 'Oman', 'Muscat', 'Middle East', 23.59, 58.41],
  ['JOD', 'Jordanian Dinar', 'Jordan', 'Amman', 'Middle East', 31.95, 35.93],
  ['ILS', 'Israeli New Shekel', 'Israel', 'Tel Aviv', 'Middle East', 32.09, 34.78],
  ['EGP', 'Egyptian Pound', 'Egypt', 'Cairo', 'Middle East', 30.04, 31.24],
  ['LBP', 'Lebanese Pound', 'Lebanon', 'Beirut', 'Middle East', 33.89, 35.5],
  ['IQD', 'Iraqi Dinar', 'Iraq', 'Baghdad', 'Middle East', 33.31, 44.37],
  ['IRR', 'Iranian Rial', 'Iran', 'Tehran', 'Middle East', 35.69, 51.39],
  ['YER', 'Yemeni Rial', 'Yemen', "Sana'a", 'Middle East', 15.37, 44.19],
  ['SYP', 'Syrian Pound', 'Syria', 'Damascus', 'Middle East', 33.51, 36.28],
  // Africa (43)
  ['ZAR', 'South African Rand', 'South Africa', 'Johannesburg', 'Africa', -26.2, 28.05],
  ['NGN', 'Nigerian Naira', 'Nigeria', 'Lagos', 'Africa', 6.52, 3.38],
  ['KES', 'Kenyan Shilling', 'Kenya', 'Nairobi', 'Africa', -1.29, 36.82],
  ['GHS', 'Ghanaian Cedi', 'Ghana', 'Accra', 'Africa', 5.6, -0.19],
  ['MAD', 'Moroccan Dirham', 'Morocco', 'Casablanca', 'Africa', 33.57, -7.59],
  ['TND', 'Tunisian Dinar', 'Tunisia', 'Tunis', 'Africa', 36.81, 10.18],
  ['DZD', 'Algerian Dinar', 'Algeria', 'Algiers', 'Africa', 36.75, 3.06],
  ['LYD', 'Libyan Dinar', 'Libya', 'Tripoli', 'Africa', 32.89, 13.19],
  ['ETB', 'Ethiopian Birr', 'Ethiopia', 'Addis Ababa', 'Africa', 9.03, 38.74],
  ['TZS', 'Tanzanian Shilling', 'Tanzania', 'Dar es Salaam', 'Africa', -6.79, 39.21],
  ['UGX', 'Ugandan Shilling', 'Uganda', 'Kampala', 'Africa', 0.35, 32.58],
  ['RWF', 'Rwandan Franc', 'Rwanda', 'Kigali', 'Africa', -1.94, 30.06],
  ['XOF', 'West African CFA Franc', 'West Africa (WAEMU)', 'Dakar', 'Africa', 14.72, -17.47],
  ['XAF', 'Central African CFA Franc', 'Central Africa (CEMAC)', 'Yaoundé', 'Africa', 3.85, 11.5],
  ['MUR', 'Mauritian Rupee', 'Mauritius', 'Port Louis', 'Africa', -20.16, 57.5],
  ['SCR', 'Seychellois Rupee', 'Seychelles', 'Victoria', 'Africa', -4.62, 55.45],
  ['BWP', 'Botswana Pula', 'Botswana', 'Gaborone', 'Africa', -24.63, 25.91],
  ['NAD', 'Namibian Dollar', 'Namibia', 'Windhoek', 'Africa', -22.56, 17.07],
  ['SZL', 'Swazi Lilangeni', 'Eswatini', 'Mbabane', 'Africa', -26.31, 31.14],
  ['LSL', 'Lesotho Loti', 'Lesotho', 'Maseru', 'Africa', -29.32, 27.48],
  ['ZMW', 'Zambian Kwacha', 'Zambia', 'Lusaka', 'Africa', -15.39, 28.32],
  ['MWK', 'Malawian Kwacha', 'Malawi', 'Lilongwe', 'Africa', -13.96, 33.77],
  ['MZN', 'Mozambican Metical', 'Mozambique', 'Maputo', 'Africa', -25.97, 32.57],
  ['AOA', 'Angolan Kwanza', 'Angola', 'Luanda', 'Africa', -8.84, 13.23],
  ['CDF', 'Congolese Franc', 'DR Congo', 'Kinshasa', 'Africa', -4.44, 15.27],
  ['MGA', 'Malagasy Ariary', 'Madagascar', 'Antananarivo', 'Africa', -18.88, 47.51],
  ['SDG', 'Sudanese Pound', 'Sudan', 'Khartoum', 'Africa', 15.5, 32.56],
  ['SSP', 'South Sudanese Pound', 'South Sudan', 'Juba', 'Africa', 4.86, 31.57],
  ['SOS', 'Somali Shilling', 'Somalia', 'Mogadishu', 'Africa', 2.05, 45.32],
  ['DJF', 'Djiboutian Franc', 'Djibouti', 'Djibouti', 'Africa', 11.59, 43.15],
  ['ERN', 'Eritrean Nakfa', 'Eritrea', 'Asmara', 'Africa', 15.32, 38.93],
  ['GMD', 'Gambian Dalasi', 'Gambia', 'Banjul', 'Africa', 13.45, -16.58],
  ['GNF', 'Guinean Franc', 'Guinea', 'Conakry', 'Africa', 9.64, -13.58],
  ['LRD', 'Liberian Dollar', 'Liberia', 'Monrovia', 'Africa', 6.3, -10.8],
  ['SLL', 'Sierra Leonean Leone (Old)', 'Sierra Leone', 'Freetown', 'Africa', 8.48, -13.23],
  ['SLE', 'Sierra Leonean Leone (New)', 'Sierra Leone', 'Freetown', 'Africa', 8.2, -12.9],
  ['CVE', 'Cape Verdean Escudo', 'Cape Verde', 'Praia', 'Africa', 14.93, -23.51],
  ['KMF', 'Comorian Franc', 'Comoros', 'Moroni', 'Africa', -11.7, 43.26],
  ['BIF', 'Burundian Franc', 'Burundi', 'Bujumbura', 'Africa', -3.38, 29.36],
  ['MRU', 'Mauritanian Ouguiya', 'Mauritania', 'Nouakchott', 'Africa', 18.07, -15.96],
  ['STN', 'Sao Tome & Principe Dobra', 'São Tomé & Príncipe', 'São Tomé', 'Africa', 0.34, 6.73],
  ['SHP', 'Saint Helena Pound', 'Saint Helena', 'Jamestown', 'Africa', -15.93, -5.72],
  ['ZWL', 'Zimbabwean Dollar', 'Zimbabwe', 'Harare', 'Africa', -17.83, 31.05],
  // Oceania (9)
  ['AUD', 'Australian Dollar', 'Australia', 'Sydney', 'Oceania', -33.87, 151.21],
  ['NZD', 'New Zealand Dollar', 'New Zealand', 'Auckland', 'Oceania', -36.85, 174.76],
  ['FJD', 'Fijian Dollar', 'Fiji', 'Suva', 'Oceania', -18.14, 178.44],
  ['PGK', 'Papua New Guinean Kina', 'Papua New Guinea', 'Port Moresby', 'Oceania', -9.44, 147.18],
  ['SBD', 'Solomon Islands Dollar', 'Solomon Islands', 'Honiara', 'Oceania', -9.43, 159.97],
  ['VUV', 'Vanuatu Vatu', 'Vanuatu', 'Port Vila', 'Oceania', -17.73, 168.32],
  ['WST', 'Samoan Tala', 'Samoa', 'Apia', 'Oceania', -13.83, -171.76],
  ['TOP', "Tongan Pa'anga", 'Tonga', "Nuku'alofa", 'Oceania', -21.14, -175.2],
  ['XPF', 'CFP Franc', 'French Polynesia', 'Papeete', 'Oceania', -17.55, -149.56]
];

/** Deterministic hash in [0, 1) for reproducible non-Table-2 chart geometry */
function hash01(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 100000) / 100000;
}

/**
 * Notable illustrative anchor Z-scores for major currencies (non-Table-2, marked `paperExact: false`)
 * aligned with Figure 2's visual range (-2.0 to +1.96 for in-control peers) and SDR narrative.
 */
const ANCHOR_Z_2026 = {
  USD: -0.92,
  EUR: -0.78,
  GBP: -0.84,
  CHF: -1.48,
  JPY: 1.42,
  CNY: -0.22,
  CNH: -0.18,
  SGD: -1.16,
  MYR: 0.44,
  THB: 0.36,
  VND: 1.18,
  AUD: 0.14,
  NZD: 0.48,
  CAD: 0.08,
  KRW: 0.94,
  HKD: -0.88,
  TWD: 0.31,
  BRL: 0.85,
  MXN: -0.46,
  ZAR: 0.72,
  SAR: -0.90,
  AED: -0.91,
  TRY: 1.84,
  ARS: 1.92,
  EGP: 1.76,
  NGN: 1.68,
  PKR: 1.64,
  LKR: 1.46
};

const YEARLY_IDR_Z = {
  2022: -0.78,
  2023: -0.14,
  2024: 0.58,
  2025: 2.14,
  2026: 2.51927
};

const SDR_SET = new Set(SDR_BASKET.map((b) => b.code));

/** Build standardized 155-currency dataset with reproducible yearly series */
const builtList = GEO_155_ROWS.map(([code, name, country, city, region, lat, lon], idx) => {
  const t2 = TOP10_MAP[code];
  const r1 = hash01(`${code}-2026`);
  const r2 = hash01(`${code}-slope`);
  const r3 = hash01(`${code}-wave`);

  let z2026;
  if (t2) {
    z2026 = t2.z;
  } else if (Object.prototype.hasOwnProperty.call(ANCHOR_Z_2026, code)) {
    z2026 = ANCHOR_Z_2026[code];
  } else {
    // Box-Muller deterministic normal-ish spread bounded inside [-1.92, +1.92]
    const u1 = Math.max(0.005, r1);
    const u2 = Math.max(0.005, r2);
    const g = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    z2026 = Math.max(-1.88, Math.min(1.90, Number((g * 0.86 - 0.14).toFixed(4))));
  }

  const slope = (r2 - 0.5) * 0.9;
  const wave = (r3 - 0.5) * 0.55;
  const yearly = {};
  for (const yr of [2022, 2023, 2024, 2025, 2026]) {
    if (code === 'IDR') {
      yearly[yr] = YEARLY_IDR_Z[yr];
    } else if (yr === 2026) {
      yearly[yr] = z2026;
    } else if (t2) {
      const progress = (yr - 2022) / 4; // 0 -> 1
      yearly[yr] = Number((t2.z * (0.28 + 0.72 * progress) + wave * (1 - progress)).toFixed(4));
    } else {
      const dt = (2026 - yr) / 4;
      const val = z2026 - slope * dt + Math.sin(yr * 1.9 + r3 * 6.28) * 0.24 * dt;
      yearly[yr] = Number(Math.max(-1.95, Math.min(1.95, val)).toFixed(4));
    }
  }

  return {
    idx,
    code,
    name,
    country,
    city,
    region,
    lat,
    lon,
    isIDR: code === 'IDR',
    isSDR: SDR_SET.has(code),
    sdrWeight: SDR_BASKET.find((b) => b.code === code)?.weight ?? 0,
    isTop10: Boolean(t2),
    paperExact: Boolean(t2),
    table2Rank: t2 ? t2.rank : null,
    table2Note: t2 ? t2.note : null,
    z2026,
    yearly
  };
});

// Sort copy for global rank (highest Z = weakest vs SDR = Rank #1)
const sortedByZ2026 = [...builtList].sort((a, b) => b.z2026 - a.z2026);
sortedByZ2026.forEach((item, i) => {
  if (item.table2Rank) {
    item.rank2026 = item.table2Rank;
  } else {
    item.rank2026 = i + 1;
  }
});

export const CURRENCIES_155 = builtList;
export const CURRENCY_BY_CODE = Object.fromEntries(CURRENCIES_155.map((c) => [c.code, c]));

/** Display ordering for Stage 2 cross-currency X-bar chart (puts major & SDR peers up front like Fig. 2) */
const FRONT_ORDER = ['USD', 'GBP', 'AUD', 'NZD', 'EUR', 'CHF', 'CAD', 'JPY', 'CNY', 'HKD', 'SGD', 'THB', 'MYR', 'IDR', 'PHP', 'INR', 'BTN', 'NPR', 'IRR', 'LYD', 'PGK', 'MUR', 'HNL'];
export const CURRENCIES_FIG2_ORDER = [
  ...FRONT_ORDER.map((k) => CURRENCY_BY_CODE[k]).filter(Boolean),
  ...CURRENCIES_155.filter((c) => !FRONT_ORDER.includes(c.code))
];

/** Classify currency Z-score relative to dynamic control limit L */
export function classifyZ(z, L = 2) {
  if (z > L) return { key: 'crit', label: 'Out of Control', short: '> UCL', color: '#FF7466' };
  if (z < -L) return { key: 'strong', label: 'Strong Outlier', short: '< LCL', color: '#38BDF8' };
  if (z > 0) return { key: 'warn', label: 'Elevated', short: 'CL–UCL', color: '#6BE0FF' };
  return { key: 'safe', label: 'Resilient', short: '≤ CL', color: '#5EEAD4' };
}

/** Count currencies in each control band for a given year & L */
export function computeBandCounts(year = 2026, L = 2) {
  let crit = 0;
  let warn = 0;
  let safe = 0;
  let strong = 0;
  for (const c of CURRENCIES_155) {
    const z = c.yearly[year] ?? c.z2026;
    if (z > L) crit++;
    else if (z < -L) strong++;
    else if (z > 0) warn++;
    else safe++;
  }
  return { crit, warn, safe, strong, total: CURRENCIES_155.length };
}

export function fmtIDR(val, decimals = 0) {
  return `Rp ${Number(val).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  })}`;
}

export function fmtZ(val, decimals = 2) {
  const sign = val > 0 ? '+' : '';
  return `${sign}${Number(val).toFixed(decimals)}`;
}
