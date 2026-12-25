/**
 * Rupiah Performance — Zero-Lag Luxurious 3D Particle Globe
 * Optimizations:
 * - world-atlas countries-110m.json (~3.5k vertices) with precomputed 3D unit vectors + centroids
 * - Batched Canvas fills: ~8 draw calls/frame total instead of ~440
 * - Pre-baked glowing orb sprites (cyan, gold, coral) stamped via drawImage() — zero per-particle gradients
 * - 160 swirling ocean & orbital halo particles for rich Fjora-inspired atmosphere
 * - Smart frame pacing: full 60FPS during drag/zoom/fly-to, calm 30FPS while idle auto-rotating
 * - Offscreen-cached ocean sphere + Fresnel specular rim (rebuilt only on resize)
 */

import {
  CURRENCIES_155,
  CURRENCY_BY_CODE,
  NUM_TO_CURR,
  SDR_BASKET,
  TOP10_TABLE2,
  classifyZ,
  fmtZ
} from './paper-data.js';

const TOPO_URL = 'https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/dist/topojson-client.min.js';
const ATLAS_URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json';

const DEG2RAD = Math.PI / 180;

function latLonToUnit(lat, lon) {
  const phi = lat * DEG2RAD;
  const lam = lon * DEG2RAD;
  const cosPhi = Math.cos(phi);
  return [cosPhi * Math.cos(lam), cosPhi * Math.sin(lam), Math.sin(phi)];
}

function normalizeLon(lon) {
  let x = lon;
  while (x > 180) x -= 360;
  while (x < -180) x += 360;
  return x;
}

function encodeRing(coords) {
  const len = coords.length;
  const vecs = new Float32Array(len * 3);
  let sx = 0, sy = 0, sz = 0;
  for (let i = 0; i < len; i++) {
    const [lon, lat] = coords[i];
    const [x, y, z] = latLonToUnit(lat, lon);
    vecs[i * 3] = x;
    vecs[i * 3 + 1] = y;
    vecs[i * 3 + 2] = z;
    sx += x; sy += y; sz += z;
  }
  const mag = Math.hypot(sx, sy, sz) || 1;
  return { vecs, count: len, cx: sx / mag, cy: sy / mag, cz: sz / mag };
}

/** Precompute graticule lines */
const GRATICULE_LINES = (() => {
  const lines = [];
  for (let lat = -60; lat <= 60; lat += 30) {
    const pts = [];
    for (let lon = -180; lon <= 180; lon += 10) pts.push(latLonToUnit(lat, lon));
    const arr = new Float32Array(pts.length * 3);
    pts.forEach((p, i) => { arr[i * 3] = p[0]; arr[i * 3 + 1] = p[1]; arr[i * 3 + 2] = p[2]; });
    lines.push({ arr, count: pts.length });
  }
  for (let lon = -180; lon < 180; lon += 30) {
    const pts = [];
    for (let lat = -80; lat <= 80; lat += 10) pts.push(latLonToUnit(lat, lon));
    const arr = new Float32Array(pts.length * 3);
    pts.forEach((p, i) => { arr[i * 3] = p[0]; arr[i * 3 + 1] = p[1]; arr[i * 3 + 2] = p[2]; });
    lines.push({ arr, count: pts.length });
  }
  return lines;
})();

const CURR_VEC = new Map(CURRENCIES_155.map((c) => [c.code, latLonToUnit(c.lat, c.lon)]));

const arcCache = new Map();
function getArcVecs(targetCode) {
  if (arcCache.has(targetCode)) return arcCache.get(targetCode);
  const v1 = CURR_VEC.get('IDR');
  const v2 = CURR_VEC.get(targetCode);
  if (!v1 || !v2) return null;
  const dot = Math.max(-1, Math.min(1, v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2]));
  const omega = Math.acos(dot);
  const sinO = Math.sin(omega);
  const steps = 22;
  const arr = new Float32Array((steps + 1) * 4);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    let x, y, z;
    if (sinO < 0.001) {
      x = v1[0] * (1 - t) + v2[0] * t;
      y = v1[1] * (1 - t) + v2[1] * t;
      z = v1[2] * (1 - t) + v2[2] * t;
    } else {
      const a = Math.sin((1 - t) * omega) / sinO;
      const b = Math.sin(t * omega) / sinO;
      x = a * v1[0] + b * v2[0];
      y = a * v1[1] + b * v2[1];
      z = a * v1[2] + b * v2[2];
    }
    const len = Math.hypot(x, y, z) || 1;
    arr[i * 4] = x / len;
    arr[i * 4 + 1] = y / len;
    arr[i * 4 + 2] = z / len;
    arr[i * 4 + 3] = Math.sin(t * Math.PI);
  }
  const out = { arr, count: steps + 1 };
  arcCache.set(targetCode, out);
  return out;
}

/** 120 swirling ocean particles inside the sphere (stamped as pre-baked sprites) */
const OCEAN_PARTICLES = Array.from({ length: 120 }, (_, i) => {
  const s1 = Math.sin(i * 12.9898 + 1.1) * 43758.5453;
  const s2 = Math.sin((i + 77) * 78.233 + 0.7) * 19453.123;
  const s3 = Math.sin((i + 19) * 37.719) * 29481.41;
  const r1 = s1 - Math.floor(s1);
  const r2 = s2 - Math.floor(s2);
  const r3 = s3 - Math.floor(s3);
  const phi = (r1 - 0.5) * 136 * DEG2RAD;
  return {
    cosPhi: Math.cos(phi),
    sinPhi: Math.sin(phi),
    lon0: (r2 - 0.5) * Math.PI * 2,
    speed: 0.045 + r3 * 0.095,
    size: 4 + (i % 4) * 2.1,
    tone: i % 9 === 0 ? 1 : i % 13 === 0 ? 2 : 0 // 0 cyan, 1 gold, 2 coral
  };
});

/** 40 outer orbital sparkle particles floating along the sphere halo */
const ORBIT_PARTICLES = Array.from({ length: 40 }, (_, i) => {
  const s1 = Math.sin(i * 91.7 + 2.3) * 15731.3;
  const r1 = s1 - Math.floor(s1);
  return {
    angle0: (i / 40) * Math.PI * 2 + r1 * 0.4,
    radiusFactor: 0.90 + (i % 5) * 0.022,
    speed: (i % 2 === 0 ? 1 : -1) * (0.04 + (i % 4) * 0.015),
    size: 3.5 + (i % 3) * 2.2,
    tone: i % 4 === 0 ? 1 : 0
  };
});

/** Bake a soft glowing radial orb sprite once */
function makeOrbSprite(innerHex, midRgba) {
  const s = 18;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(s / 2, s / 2, 0.5, s / 2, s / 2, s / 2);
  grad.addColorStop(0, innerHex);
  grad.addColorStop(0.35, midRgba);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, s, s);
  return c;
}

const ORB_CYAN = makeOrbSprite('#E6FBFF', 'rgba(107, 224, 255, 0.62)');
const ORB_GOLD = makeOrbSprite('#FFF3D1', 'rgba(234, 182, 102, 0.58)');
const ORB_CORAL = makeOrbSprite('#FFE1DC', 'rgba(255, 116, 102, 0.56)');
const ORBS = [ORB_CYAN, ORB_GOLD, ORB_CORAL];

/** Sharper pinpoint sprites for radiating 3D globe aura particles */
function makeAuraSprite(coreHex, midRgba) {
  const s = 24;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(s / 2, s / 2, 0.4, s / 2, s / 2, s / 2);
  grad.addColorStop(0, coreHex);
  grad.addColorStop(0.22, midRgba);
  grad.addColorStop(0.55, midRgba.replace(/[\d.]+\)$/, '0.14)'));
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, s, s);
  return c;
}

const AURA_ORBS = [
  makeAuraSprite('#F0FDFF', 'rgba(110, 228, 255, 0.82)'),
  makeAuraSprite('#FFF7DD', 'rgba(238, 190, 112, 0.78)'),
  makeAuraSprite('#FFE4DF', 'rgba(255, 122, 108, 0.78)')
];

const IS_MOBILE = window.matchMedia?.('(max-width: 768px)').matches || (navigator.maxTouchPoints > 1 && window.innerWidth < 1024);
const LOW_TIER =
  IS_MOBILE ||
  (typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4) ||
  (typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 4) ||
  (navigator.connection?.saveData === true);

const GLOBE_DPR_CAP = LOW_TIER ? 1.0 : 1.35;
const AURA_DPR_CAP = LOW_TIER ? 0.65 : 0.8;
const AURA_COUNT = LOW_TIER ? 44 : 84;
const CORONA_COUNT = LOW_TIER ? 12 : 20;
const OCEAN_LIMIT = LOW_TIER ? 36 : 72;
const ORBIT_LIMIT = LOW_TIER ? 14 : 24;
const IDLE_FRAME_MS = LOW_TIER ? 50 : 41;
const ACTIVE_FRAME_MS = LOW_TIER ? 22 : 15;

function createAuraParticle(i, randomLife = false) {
  const s1 = Math.sin(i * 19.31 + 0.7) * 43758.5453;
  const s2 = Math.sin(i * 47.73 + 2.1) * 29481.41;
  const s3 = Math.sin(i * 83.17 + 1.3) * 15731.3;
  const r1 = s1 - Math.floor(s1);
  const r2 = s2 - Math.floor(s2);
  const r3 = s3 - Math.floor(s3);
  return {
    angle: (i / AURA_COUNT) * Math.PI * 2 + (r1 - 0.5) * 0.25,
    life: randomLife ? r2 : 0,
    rate: 0.16 + r3 * 0.24,
    distFactor: 0.58 + r1 * 1.42,
    swirl: (i % 2 === 0 ? 1 : -1) * (0.06 + r2 * 0.16),
    size: 6 + r3 * 10,
    tone: i % 8 === 0 ? 1 : i % 11 === 0 ? 2 : 0,
    baseAlpha: 0.54 + r2 * 0.42
  };
}

const CORONA_PARTICLES = Array.from({ length: CORONA_COUNT }, (_, i) => {
  const s1 = Math.sin(i * 31.7 + 4.2) * 19453.12;
  const r1 = s1 - Math.floor(s1);
  return {
    angle0: (i / CORONA_COUNT) * Math.PI * 2 + r1 * 0.22,
    speed: (i % 2 === 0 ? 1 : -1) * (0.055 + r1 * 0.065),
    radiusOffset: 1.03 + (i % 5) * 0.035,
    pulseRate: 1.1 + r1 * 1.4,
    pulsePhase: r1 * Math.PI * 2,
    size: 7 + (i % 4) * 3.0,
    tone: i % 4 === 0 ? 1 : 0
  };
});

let sharedAtlasPromise = null;
function loadScriptOnce(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-globe-src="${src}"]`);
    if (existing) {
      if (existing.dataset.loaded === '1') return resolve();
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', reject, { once: true });
      return;
    }
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.dataset.globeSrc = src;
    s.addEventListener('load', () => { s.dataset.loaded = '1'; resolve(); }, { once: true });
    s.addEventListener('error', reject, { once: true });
    document.head.appendChild(s);
  });
}

function loadWorldFeatures() {
  if (sharedAtlasPromise) return sharedAtlasPromise;
  sharedAtlasPromise = (async () => {
    await loadScriptOnce(TOPO_URL);
    const resp = await fetch(ATLAS_URL);
    if (!resp.ok) throw new Error(`Atlas HTTP ${resp.status}`);
    const topo = await resp.json();
    const fc = window.topojson.feature(topo, topo.objects.countries);
    return fc.features.map((f) => {
      const id = String(f.id ?? '').padStart(3, '0');
      const code = NUM_TO_CURR[id] || null;
      const geom = f.geometry;
      let rawRings = [];
      if (geom && geom.type === 'Polygon') rawRings = [geom.coordinates[0]];
      else if (geom && geom.type === 'MultiPolygon') rawRings = geom.coordinates.map((p) => p[0]);
      return {
        code,
        rings: rawRings.filter((r) => r.length >= 3).map(encodeRing)
      };
    });
  })().catch(() => null);
  return sharedAtlasPromise;
}

export class RupiahGlobe {
  constructor(container, opts = {}) {
    this.container = container;
    this.scaleTarget = opts.scaleTarget || null;
    this.auraCanvas = opts.auraCanvas || null;
    this.auraCtx = this.auraCanvas ? this.auraCanvas.getContext('2d', { alpha: true }) : null;
    this._auraDpr = Math.min(window.devicePixelRatio || 1, AURA_DPR_CAP);
    this._auraW = 0;
    this._auraH = 0;
    this._auraCx = 0;
    this._auraCy = 0;
    this._auraBaseGlobeR = 0;
    this._auraGlobeR = 0;
    this._prevAuraBox = null;
    this._auraSkip = false;
    this._scrollPauseUntil = 0;
    this._lastScaleWritten = -1;
    this._auraParticles = this.auraCanvas
      ? Array.from({ length: AURA_COUNT }, (_, i) => createAuraParticle(i, true))
      : [];
    this._reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;
    this._auraStaticDrawn = false;
    if (this.scaleTarget) this.scaleTarget.style.setProperty('--globe-scale', '1');

    this.onSelect = opts.onSelectCurrency || (() => {});
    this.onHover = opts.onHoverCurrency || (() => {});

    this.state = {
      layer: opts.layer || 'zscore',
      year: opts.year || 2026,
      L: opts.L || 2,
      selectedCode: opts.selectedCode || 'IDR'
    };

    this.camLat = 6;
    this.camLon = 92;
    this.targetLat = null;
    this.targetLon = null;
    this.velLat = 0;
    this.velLon = 0;
    this.zoom = 1.0;
    this.targetZoom = 1.0;

    this.isDragging = false;
    this.dragMoved = false;
    this.lastX = 0;
    this.lastY = 0;
    this.idleTimer = 0;
    this.hoverCode = null;
    this.screenNodes = [];
    this.features = null;
    this.fillBuckets = null;
    this.phase = 0;
    this.destroyed = false;
    this.isVisible = true;
    this.rafId = null;
    this._lastDrawTs = 0;

    this.canvas = document.createElement('canvas');
    this.canvas.setAttribute('aria-label', 'Interactive globe comparing Indonesian Rupiah against 155 global currencies');
    this.ctx = this.canvas.getContext('2d', { alpha: true });
    this.container.appendChild(this.canvas);

    this._oceanCache = document.createElement('canvas');
    this._rimCache = document.createElement('canvas');

    this.dpr = Math.min(window.devicePixelRatio || 1, GLOBE_DPR_CAP);
    this.width = 300;
    this.height = 300;
    this._nodeCache = [];
    this._arcTargets = [];

    this._bindEvents();
    this._rebuildNodeCache();
    this.resize();

    loadWorldFeatures().then((feats) => {
      if (!this.destroyed && feats) {
        this.features = feats;
        this._rebuildFillBuckets();
        this.renderFrame();
      }
    });

    this.lastTs = performance.now();
    this._ensureLoop();
  }

  _bucketKeyForCode(code) {
    if (!code) return 'dim';
    const c = CURRENCY_BY_CODE[code];
    if (!c) return 'dim';
    const { layer, year, L, selectedCode } = this.state;
    const z = c.yearly[year] ?? c.z2026;
    const cls = classifyZ(z, L);

    if (code === selectedCode && code !== 'IDR') return 'sel';
    if (code === 'IDR') return z > L ? 'idrCrit' : 'idrOk';
    if (layer === 'top10') return c.isTop10 ? 'crit' : 'dim';
    if (layer === 'sdr') return c.isSDR ? 'sdr' : 'dim';
    return cls.key;
  }

  _rebuildFillBuckets() {
    if (!this.features) return;
    const buckets = {
      dim: [], safe: [], warn: [], crit: [], strong: [], sdr: [], sel: [], idrCrit: [], idrOk: []
    };
    for (let i = 0; i < this.features.length; i++) {
      const f = this.features[i];
      const key = this._bucketKeyForCode(f.code);
      const target = buckets[key] || buckets.dim;
      for (let r = 0; r < f.rings.length; r++) target.push(f.rings[r]);
    }
    this.fillBuckets = [
      ['rgba(12, 52, 76, 0.34)', buckets.dim],
      ['rgba(94, 234, 212, 0.32)', buckets.safe],
      ['rgba(56, 189, 248, 0.42)', buckets.warn],
      ['rgba(129, 140, 248, 0.42)', buckets.strong],
      ['rgba(255, 116, 102, 0.56)', buckets.crit],
      ['rgba(107, 224, 255, 0.68)', buckets.sdr],
      ['rgba(175, 242, 255, 0.72)', buckets.sel],
      ['rgba(107, 224, 255, 0.85)', buckets.idrOk],
      ['rgba(255, 124, 108, 0.90)', buckets.idrCrit]
    ].filter(([, list]) => list.length > 0);
  }

  _buildStaticCaches() {
    const w = this.width;
    const h = this.height;
    const cx = w / 2;
    const cy = h / 2;
    const baseR = Math.min(w, h) * 0.495;
    const cw = Math.round(w * this.dpr);
    const ch = Math.round(h * this.dpr);

    this._oceanCache.width = cw;
    this._oceanCache.height = ch;
    const octx = this._oceanCache.getContext('2d');
    octx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    octx.clearRect(0, 0, w, h);
    octx.beginPath();
    octx.arc(cx, cy, baseR, 0, Math.PI * 2);
    octx.clip();

    // Rich luxurious multi-stop ocean lens inspired by Fjora's sunlit turquoise pen
    const grad = octx.createRadialGradient(
      cx - baseR * 0.22, cy - baseR * 0.24, baseR * 0.05,
      cx, cy, baseR * 1.06
    );
    grad.addColorStop(0, '#44cdf0');
    grad.addColorStop(0.24, '#1b8db8');
    grad.addColorStop(0.58, '#0b4a6e');
    grad.addColorStop(0.88, '#042338');
    grad.addColorStop(1, '#021220');
    octx.fillStyle = grad;
    octx.fillRect(0, 0, w, h);

    // Subtle concentric depth rings
    octx.strokeStyle = 'rgba(195, 246, 255, 0.11)';
    octx.lineWidth = 1;
    for (let f = 0.24; f <= 0.88; f += 0.16) {
      octx.beginPath();
      octx.arc(cx, cy, baseR * f, 0, Math.PI * 2);
      octx.stroke();
    }

    // Specular glass Fresnel rim
    this._rimCache.width = cw;
    this._rimCache.height = ch;
    const rctx = this._rimCache.getContext('2d');
    rctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    rctx.clearRect(0, 0, w, h);
    rctx.beginPath();
    rctx.arc(cx, cy, baseR, 0, Math.PI * 2);
    rctx.clip();
    const rim = rctx.createRadialGradient(
      cx - baseR * 0.24, cy - baseR * 0.28, baseR * 0.50,
      cx, cy, baseR
    );
    rim.addColorStop(0, 'rgba(255, 255, 255, 0.09)');
    rim.addColorStop(0.68, 'rgba(0, 0, 0, 0)');
    rim.addColorStop(0.92, 'rgba(145, 238, 255, 0.34)');
    rim.addColorStop(1, 'rgba(255, 248, 224, 0.68)');
    rctx.fillStyle = rim;
    rctx.fillRect(0, 0, w, h);
  }

  _bindEvents() {
    this._onPointerDown = (e) => {
      this.isDragging = true;
      this.dragMoved = false;
      this.targetLat = null;
      this.targetLon = null;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      this.velLat = 0;
      this.velLon = 0;
      this.canvas.setPointerCapture?.(e.pointerId);
      this._ensureLoop();
    };

    this._onPointerMove = (e) => {
      if (this.isDragging) {
        const dx = e.clientX - this.lastX;
        const dy = e.clientY - this.lastY;
        if (dx * dx + dy * dy > 4) this.dragMoved = true;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        const sens = 0.28 / this.zoom;
        this.camLon = normalizeLon(this.camLon - dx * sens);
        this.camLat = Math.max(-72, Math.min(72, this.camLat + dy * sens));
        this.velLon = -dx * sens * 0.65;
        this.velLat = dy * sens * 0.65;
        this.idleTimer = 3.2;
        if (this.hoverCode !== null) {
          this.hoverCode = null;
          this.onHover(null, 0, 0);
        }
        return;
      }

      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.width / (rect.width || this.width);
      const scaleY = this.height / (rect.height || this.height);
      const hit = this._pickNode((e.clientX - rect.left) * scaleX, (e.clientY - rect.top) * scaleY);
      if (hit !== this.hoverCode) {
        this.hoverCode = hit;
        this.canvas.style.cursor = hit ? 'pointer' : 'grab';
        this.onHover(hit ? CURRENCY_BY_CODE[hit] : null, e.clientX, e.clientY);
      }
    };

    this._onPointerUp = (e) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      this.canvas.releasePointerCapture?.(e.pointerId);
      if (!this.dragMoved) {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.width / (rect.width || this.width);
        const scaleY = this.height / (rect.height || this.height);
        const hit = this._pickNode((e.clientX - rect.left) * scaleX, (e.clientY - rect.top) * scaleY);
        if (hit) {
          this.focusCurrency(hit);
          this.onSelect(hit);
        }
      }
    };

    this._onPointerLeave = () => {
      if (this.hoverCode !== null) {
        this.hoverCode = null;
        this.onHover(null, 0, 0);
      }
    };

    this._onWheel = (e) => {
      const allowPlainWheel = window.innerWidth >= 1024;
      if (!allowPlainWheel && !e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      this.setZoom(this.targetZoom + (e.deltaY < 0 ? 0.12 : -0.12));
    };

    this._onVisibility = () => {
      if (!document.hidden && this.isVisible) {
        this._syncAuraMetrics();
        this._ensureLoop();
      }
    };

    this._onAuraLayout = () => {
      if (IS_MOBILE) this._scrollPauseUntil = performance.now() + 200;
      if (this.auraCanvas && !this.destroyed) {
        if (this._auraRafPending) return;
        this._auraRafPending = true;
        requestAnimationFrame(() => {
          this._auraRafPending = false;
          this._resizeAuraCanvas();
          this._syncAuraMetrics();
        });
      }
    };

    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    this.canvas.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    this.canvas.addEventListener('pointerleave', this._onPointerLeave);
    this.canvas.addEventListener('wheel', this._onWheel, { passive: false });
    document.addEventListener('visibilitychange', this._onVisibility);
    if (this.auraCanvas) {
      window.addEventListener('resize', this._onAuraLayout, { passive: true });
      window.addEventListener('scroll', this._onAuraLayout, { passive: true });
    }

    this._ro = new ResizeObserver(() => this.resize());
    this._ro.observe(this.container);

    this._io = new IntersectionObserver(
      (entries) => {
        this.isVisible = entries.some((en) => en.isIntersecting);
        if (this.isVisible) {
          this._syncAuraMetrics();
          this._ensureLoop();
        } else {
          this._clearAuraCanvas();
        }
      },
      { threshold: 0.05 }
    );
    this._io.observe(this.container);
  }

  _ensureLoop() {
    if (!this.rafId && !this.destroyed && this.isVisible && !document.hidden) {
      this.lastTs = performance.now();
      this.rafId = requestAnimationFrame((t) => this._loop(t));
    }
  }

  _pickNode(mx, my) {
    let bestCode = null;
    let bestDistSq = 196;
    for (let i = this.screenNodes.length - 1; i >= 0; i--) {
      const n = this.screenNodes[i];
      const dx = mx - n.x;
      const dy = my - n.y;
      const dSq = dx * dx + dy * dy;
      const lim = Math.max(n.r + 5, 10);
      if (dSq < lim * lim && dSq < bestDistSq) {
        bestDistSq = dSq;
        bestCode = n.code;
      }
    }
    return bestCode;
  }

  _rebuildNodeCache() {
    const { layer, year, L, selectedCode } = this.state;
    const ctx = this.ctx;
    ctx.font = '700 9.5px "JetBrains Mono", monospace';

    this._nodeCache = CURRENCIES_155.map((c) => {
      const z = c.yearly[year] ?? c.z2026;
      const cls = classifyZ(z, L);
      const isSel = c.code === selectedCode;
      const isFocal = c.isIDR || c.isTop10 || c.isSDR || isSel;
      const tag = `${c.code} ${fmtZ(z, 2)}`;
      const tagW = isFocal ? ctx.measureText(tag).width : 0;
      return {
        c,
        code: c.code,
        v: CURR_VEC.get(c.code),
        z,
        color: cls.color,
        isIDR: c.isIDR,
        isCritIDR: c.isIDR && z > L,
        isSel,
        isFocal,
        r: c.isIDR ? 5.6 : isSel ? 5.2 : isFocal ? 3.9 : 2.1,
        alphaMul: layer === 'top10' && !c.isTop10 && !isSel ? 0.24 : layer === 'sdr' && !c.isSDR && !c.isIDR && !isSel ? 0.24 : 1,
        showLabelBase: c.isIDR || isSel,
        showLayerLabel: (layer === 'sdr' && c.isSDR) || (layer === 'top10' && c.isTop10),
        tag,
        tagW
      };
    });

    if (layer === 'sdr') {
      this._arcTargets = SDR_BASKET.map((b) => b.code);
    } else if (layer === 'top10') {
      this._arcTargets = TOP10_TABLE2.filter((t) => t.code !== 'IDR').map((t) => t.code);
    } else {
      const list = ['USD', 'EUR', 'IRR', 'PHP', 'JPY'];
      if (selectedCode && selectedCode !== 'IDR' && !list.includes(selectedCode)) list.push(selectedCode);
      this._arcTargets = list;
    }
  }

  _resizeAuraCanvas() {
    if (!this.auraCanvas) return;
    const rect = this.auraCanvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    if (w === this._auraW && h === this._auraH) return;
    this._auraW = w;
    this._auraH = h;
    this._auraDpr = Math.min(window.devicePixelRatio || 1, AURA_DPR_CAP);
    this.auraCanvas.width = Math.round(w * this._auraDpr);
    this.auraCanvas.height = Math.round(h * this._auraDpr);
    this._prevAuraBox = null;
    this._auraStaticDrawn = false;
  }

  _syncAuraMetrics() {
    if (!this.auraCanvas) return;
    this._resizeAuraCanvas();
    const gRect = this.container.getBoundingClientRect();
    const aRect = this.auraCanvas.getBoundingClientRect();
    if (gRect.width < 10 || gRect.height < 10) return;
    this._auraCx = gRect.left - aRect.left + gRect.width * 0.5;
    this._auraCy = gRect.top - aRect.top + gRect.height * 0.5;
    // Unscaled base radius so aura expands/contracts seamlessly with CSS scale(this.zoom)
    const curScale = this.scaleTarget ? (this.zoom || 1) : 1;
    this._auraBaseGlobeR = (Math.min(gRect.width, gRect.height) / curScale) * 0.54;
    this._auraGlobeR = this._auraBaseGlobeR * curScale;
  }

  _clearAuraCanvas() {
    if (!this.auraCtx || !this._auraW || !this._auraH) return;
    this.auraCtx.setTransform(this._auraDpr, 0, 0, this._auraDpr, 0, 0);
    this.auraCtx.clearRect(0, 0, this._auraW, this._auraH);
    this._prevAuraBox = null;
  }

  _renderAura(dt) {
    if (!this.auraCtx || !this.isVisible || this._auraBaseGlobeR < 20) return;
    if (this._reducedMotion && this._auraStaticDrawn) return;

    this._auraGlobeR = this._auraBaseGlobeR * (this.scaleTarget ? this.zoom : 1);
    const ctx = this.auraCtx;
    const cx = this._auraCx;
    const cy = this._auraCy;
    const gr = this._auraGlobeR;
    const idrBreach = (CURRENCY_BY_CODE.IDR?.yearly[this.state.year] ?? 2.52) > this.state.L;

    ctx.setTransform(this._auraDpr, 0, 0, this._auraDpr, 0, 0);

    // Dirty-rect clearing: clear only the union of previous and current aura bounds
    const maxR = gr * 2.15 + 24;
    const bx = Math.max(0, Math.floor(cx - maxR));
    const by = Math.max(0, Math.floor(cy - maxR));
    const bx2 = Math.min(this._auraW, Math.ceil(cx + maxR));
    const by2 = Math.min(this._auraH, Math.ceil(cy + maxR));
    if (this._prevAuraBox) {
      const ux = Math.min(this._prevAuraBox.x, bx);
      const uy = Math.min(this._prevAuraBox.y, by);
      const ux2 = Math.max(this._prevAuraBox.x2, bx2);
      const uy2 = Math.max(this._prevAuraBox.y2, by2);
      ctx.clearRect(ux, uy, Math.max(0, ux2 - ux), Math.max(0, uy2 - uy));
    } else {
      ctx.clearRect(0, 0, this._auraW, this._auraH);
    }
    this._prevAuraBox = { x: bx, y: by, x2: bx2, y2: by2 };

    // 1. Corona rim embers orbiting right outside the 3D globe ring
    for (let i = 0; i < CORONA_PARTICLES.length; i++) {
      const c = CORONA_PARTICLES[i];
      const ang = c.angle0 + this.phase * c.speed;
      const rr = gr * c.radiusOffset + Math.sin(this.phase * c.pulseRate + c.pulsePhase) * 4;
      const px = cx + Math.cos(ang) * rr;
      const py = cy + Math.sin(ang) * rr;
      const alpha = 0.34 + 0.46 * (0.5 + 0.5 * Math.sin(this.phase * c.pulseRate + c.pulsePhase));
      const sz = c.size;
      ctx.globalAlpha = alpha;
      ctx.drawImage(AURA_ORBS[c.tone], px - sz / 2, py - sz / 2, sz, sz);
    }

    // 2. Radiating aura particles flowing outward from the 3D globe rim
    const advance = this._reducedMotion ? 0 : dt;
    for (let i = 0; i < this._auraParticles.length; i++) {
      const p = this._auraParticles[i];
      if (advance > 0) {
        p.life += advance * p.rate;
        if (p.life >= 1) {
          p.life -= 1;
          p.angle = (p.angle + 0.6180339887 * Math.PI * 2) % (Math.PI * 2);
        }
      }

      const easeOut = 1 - Math.pow(1 - p.life, 1.55);
      const dist = gr * 0.96 + easeOut * gr * p.distFactor;
      const ang = p.angle + p.swirl * p.life;
      const px = cx + Math.cos(ang) * dist;
      const py = cy + Math.sin(ang) * dist;

      if (px < -20 || px > this._auraW + 20 || py < -20 || py > this._auraH + 20) continue;

      const fade = Math.sin(p.life * Math.PI);
      const alpha = fade * Math.sqrt(fade) * p.baseAlpha;
      if (alpha < 0.02) continue;

      const sz = p.size * (0.65 + (1 - p.life) * 0.45);
      const spriteIdx = p.tone === 2 && !idrBreach ? 0 : p.tone;
      ctx.globalAlpha = alpha;
      ctx.drawImage(AURA_ORBS[spriteIdx], px - sz / 2, py - sz / 2, sz, sz);
    }

    ctx.globalAlpha = 1;
    if (this._reducedMotion) this._auraStaticDrawn = true;
  }

  resize() {
    // Use unscaled layout dimensions (clientWidth/clientHeight) so CSS scale() never double-scales canvas
    const w = Math.max(160, Math.round(this.container.clientWidth || this.container.getBoundingClientRect().width));
    const h = Math.max(160, Math.round(this.container.clientHeight || this.container.getBoundingClientRect().height));
    if (w !== this.width || h !== this.height || this._oceanCache.width === 0) {
      this.width = w;
      this.height = h;
      this.dpr = Math.min(window.devicePixelRatio || 1, GLOBE_DPR_CAP);
      this.canvas.width = Math.round(w * this.dpr);
      this.canvas.height = Math.round(h * this.dpr);
      this.canvas.style.width = `${w}px`;
      this.canvas.style.height = `${h}px`;
      this._buildStaticCaches();
      this._rebuildNodeCache();
      this.renderFrame();
    }
    this._syncAuraMetrics();
    this._renderAura(0);
  }

  setState(partial) {
    Object.assign(this.state, partial);
    this._rebuildFillBuckets();
    this._rebuildNodeCache();
    if (partial.selectedCode && partial.fly !== false) {
      const c = CURRENCY_BY_CODE[partial.selectedCode];
      if (c) this.flyTo(c.lat, c.lon);
    }
    this.renderFrame();
  }

  focusCurrency(code) {
    const c = CURRENCY_BY_CODE[code];
    if (!c) return;
    this.state.selectedCode = code;
    this._rebuildFillBuckets();
    this._rebuildNodeCache();
    this.flyTo(c.lat, c.lon);
  }

  flyTo(lat, lon) {
    this.targetLat = Math.max(-68, Math.min(68, lat));
    this.targetLon = normalizeLon(lon);
    this.idleTimer = 5.0;
    this._ensureLoop();
  }

  resetView() {
    this.targetZoom = 1.0;
    this.flyTo(6, 92);
  }

  setZoom(val) {
    const maxZ = IS_MOBILE ? 1.25 : 1.55;
    this.targetZoom = Math.max(0.78, Math.min(maxZ, val));
    this.idleTimer = 3.0;
    this._ensureLoop();
  }

  _loop(ts) {
    if (this.destroyed || document.hidden || !this.isVisible) {
      this.rafId = null;
      return;
    }

    // Yield completely during active mobile finger-scroll so page scroll stays 60fps
    if (IS_MOBILE && ts < this._scrollPauseUntil) {
      this.lastTs = ts;
      this.rafId = requestAnimationFrame((t) => this._loop(t));
      return;
    }

    const active =
      this.isDragging ||
      this.targetLat !== null ||
      Math.hypot(this.velLon, this.velLat) > 0.02 ||
      Math.abs(this.targetZoom - this.zoom) > 0.005;

    const minInterval = active ? ACTIVE_FRAME_MS : IDLE_FRAME_MS;
    if (ts - this._lastDrawTs < minInterval) {
      this.rafId = requestAnimationFrame((t) => this._loop(t));
      return;
    }
    this._lastDrawTs = ts;

    const dt = Math.min(0.06, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;
    this.phase += dt;
    if (this.idleTimer > 0) this.idleTimer -= dt;

    this.zoom += (this.targetZoom - this.zoom) * Math.min(1, dt * 8);
    if (this.scaleTarget && Math.abs(this.zoom - this._lastScaleWritten) > 0.0005) {
      this._lastScaleWritten = this.zoom;
      this.scaleTarget.style.setProperty('--globe-scale', this.zoom.toFixed(4));
    }

    if (this.targetLat !== null && this.targetLon !== null && !this.isDragging) {
      const dLon = normalizeLon(this.targetLon - this.camLon);
      const dLat = this.targetLat - this.camLat;
      this.camLon = normalizeLon(this.camLon + dLon * Math.min(1, dt * 5.2));
      this.camLat += dLat * Math.min(1, dt * 5.2);
      if (dLon * dLon + dLat * dLat < 0.08) {
        this.targetLat = null;
        this.targetLon = null;
      }
    } else if (!this.isDragging) {
      if (this.velLon * this.velLon + this.velLat * this.velLat > 0.0004) {
        this.camLon = normalizeLon(this.camLon + this.velLon);
        this.camLat = Math.max(-72, Math.min(72, this.camLat + this.velLat));
        this.velLon *= 0.9;
        this.velLat *= 0.9;
      } else if (this.idleTimer <= 0) {
        this.camLon = normalizeLon(this.camLon + dt * 3.4);
      }
    }

    this.renderFrame();
    if (!active || (this._auraSkip = !this._auraSkip)) {
      this._renderAura(active ? dt * 2 : dt);
    }
    this.rafId = requestAnimationFrame((t) => this._loop(t));
  }

  renderFrame() {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const cx = w / 2;
    const cy = h / 2;
    const baseR = Math.min(w, h) * 0.495;
    // When scaleTarget is provided, the entire circular ring physically scales via CSS transform
    const radius = this.scaleTarget ? baseR : baseR * this.zoom;

    const p0 = this.camLat * DEG2RAD;
    const l0 = this.camLon * DEG2RAD;
    const sp0 = Math.sin(p0), cp0 = Math.cos(p0);
    const sl0 = Math.sin(l0), cl0 = Math.cos(l0);
    const fx = cp0 * cl0, fy = cp0 * sl0, fz = sp0;
    const rx = -sl0, ry = cl0;
    const ux = -sp0 * cl0, uy = -sp0 * sl0, uz = cp0;

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // 1. Cached ocean sphere
    ctx.drawImage(this._oceanCache, 0, 0, w, h);

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, baseR, 0, Math.PI * 2);
    ctx.clip();

    // 2. Graticule (1 batched stroke)
    ctx.strokeStyle = 'rgba(182, 240, 255, 0.11)';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    for (let g = 0; g < GRATICULE_LINES.length; g++) {
      const { arr, count } = GRATICULE_LINES[g];
      let started = false;
      for (let i = 0; i < count; i++) {
        const vx = arr[i * 3], vy = arr[i * 3 + 1], vz = arr[i * 3 + 2];
        if (vx * fx + vy * fy + vz * fz >= 0) {
          const sx = cx + radius * (vx * rx + vy * ry);
          const sy = cy - radius * (vx * ux + vy * uy + vz * uz);
          if (!started) { ctx.moveTo(sx, sy); started = true; } else ctx.lineTo(sx, sy);
        } else started = false;
      }
    }
    ctx.stroke();

    // 3. Single-pass batched TopoJSON country fills + coastline stroke (cuts projection work in half)
    if (this.fillBuckets) {
      ctx.strokeStyle = 'rgba(208, 246, 255, 0.22)';
      ctx.lineWidth = 0.55;
      for (let b = 0; b < this.fillBuckets.length; b++) {
        const [fillStyle, rings] = this.fillBuckets[b];
        ctx.fillStyle = fillStyle;
        ctx.beginPath();
        let anyFilled = false;
        for (let r = 0; r < rings.length; r++) {
          const ring = rings[r];
          if (ring.cx * fx + ring.cy * fy + ring.cz * fz < -0.32) continue;
          const vecs = ring.vecs;
          let started = false;
          let vis = 0;
          for (let k = 0; k < ring.count; k++) {
            const vx = vecs[k * 3], vy = vecs[k * 3 + 1], vz = vecs[k * 3 + 2];
            if (vx * fx + vy * fy + vz * fz >= -0.02) {
              vis++;
              const sx = cx + radius * (vx * rx + vy * ry);
              const sy = cy - radius * (vx * ux + vy * uy + vz * uz);
              if (!started) { ctx.moveTo(sx, sy); started = true; } else ctx.lineTo(sx, sy);
            } else {
              started = false;
            }
          }
          if (vis > 2) {
            ctx.closePath();
            anyFilled = true;
          }
        }
        if (anyFilled) {
          ctx.fill();
          ctx.stroke();
        }
      }
    }

    // 4. Adaptive ocean particles (ultra-fast sprite drawImage stamps)
    for (let i = 0; i < OCEAN_LIMIT; i++) {
      const p = OCEAN_PARTICLES[i];
      const lam = p.lon0 + this.phase * p.speed;
      const px = p.cosPhi * Math.cos(lam);
      const py = p.cosPhi * Math.sin(lam);
      const pz = p.sinPhi;
      const depth = px * fx + py * fy + pz * fz;
      if (depth < 0.04) continue;
      const sx = cx + radius * (px * rx + py * ry);
      const sy = cy - radius * (px * ux + py * uy + pz * uz);
      const sz = p.size * (0.7 + depth * 0.45);
      ctx.drawImage(ORBS[p.tone], sx - sz / 2, sy - sz / 2, sz, sz);
    }

    // 5. Adaptive outer orbital halo particles inside lens rim
    for (let i = 0; i < ORBIT_LIMIT; i++) {
      const o = ORBIT_PARTICLES[i];
      const ang = o.angle0 + this.phase * o.speed;
      const rr = baseR * o.radiusFactor;
      const sx = cx + rr * Math.cos(ang);
      const sy = cy + rr * Math.sin(ang);
      const sz = o.size;
      ctx.drawImage(ORBS[o.tone], sx - sz / 2, sy - sz / 2, sz, sz);
    }

    // 6. Precomputed geodesic arcs & luminous traveling comets from Jakarta (IDR)
    const arcTargets = this._arcTargets;
    for (let a = 0; a < arcTargets.length; a++) {
      const code = arcTargets[a];
      const arc = getArcVecs(code);
      const target = CURRENCY_BY_CODE[code];
      if (!arc || !target) continue;
      const isAct = code === this.state.selectedCode;
      const isCrit = (target.yearly[this.state.year] ?? target.z2026) > this.state.L;
      const { arr, count } = arc;
      const liftAmp = isAct ? 0.14 : 0.088;

      ctx.beginPath();
      let started = false;
      for (let i = 0; i < count; i++) {
        const vx = arr[i * 4], vy = arr[i * 4 + 1], vz = arr[i * 4 + 2], lf = arr[i * 4 + 3];
        if (vx * fx + vy * fy + vz * fz > -0.15) {
          const rr = radius * (1 + lf * liftAmp);
          const sx = cx + rr * (vx * rx + vy * ry);
          const sy = cy - rr * (vx * ux + vy * uy + vz * uz);
          if (!started) { ctx.moveTo(sx, sy); started = true; } else ctx.lineTo(sx, sy);
        } else started = false;
      }
      ctx.strokeStyle = isAct ? 'rgba(255,255,255,0.95)' : isCrit ? 'rgba(255,140,122,0.68)' : 'rgba(148,238,255,0.52)';
      ctx.lineWidth = isAct ? 2.0 : 1.15;
      ctx.stroke();

      // Traveling glowing orb comet
      const pulseT = (this.phase * 0.36 + a * 0.19) % 1;
      const pi = Math.min(count - 1, Math.floor(pulseT * count));
      const pvx = arr[pi * 4], pvy = arr[pi * 4 + 1], pvz = arr[pi * 4 + 2], plf = arr[pi * 4 + 3];
      if (pvx * fx + pvy * fy + pvz * fz > 0.02) {
        const rr = radius * (1 + plf * liftAmp);
        const px = cx + rr * (pvx * rx + pvy * ry);
        const py = cy - rr * (pvx * ux + pvy * uy + pvz * uz);
        const ps = isAct ? 13 : 9.5;
        ctx.drawImage(isCrit ? ORB_CORAL : ORB_CYAN, px - ps / 2, py - ps / 2, ps, ps);
      }
    }

    // 7. Batched 155 Currency beacon nodes (4 color passes for non-focal + individual focal nodes)
    this.screenNodes.length = 0;
    const { layer } = this.state;
    const dotBuckets = new Map();
    const focalQueue = [];

    for (let i = 0; i < this._nodeCache.length; i++) {
      const n = this._nodeCache[i];
      const v = n.v;
      const depth = v[0] * fx + v[1] * fy + v[2] * fz;
      if (depth < 0) continue;
      const sx = cx + radius * (v[0] * rx + v[1] * ry);
      const sy = cy - radius * (v[0] * ux + v[1] * uy + v[2] * uz);
      const isHov = n.code === this.hoverCode;

      this.screenNodes.push({ code: n.code, x: sx, y: sy, r: isHov ? 5.2 : n.r });

      if (n.isFocal || isHov) {
        focalQueue.push([n, sx, sy, depth, isHov]);
      } else {
        let arr = dotBuckets.get(n.color);
        if (!arr) { arr = []; dotBuckets.set(n.color, arr); }
        arr.push(sx, sy);
      }
    }

    // Single batched fill per color for all ~135 background currency dots
    ctx.globalAlpha = layer === 'top10' || layer === 'sdr' ? 0.22 : 0.72;
    for (const [color, pts] of dotBuckets) {
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let j = 0; j < pts.length; j += 2) {
        const px = pts[j];
        const py = pts[j + 1];
        ctx.moveTo(px + 2.1, py);
        ctx.arc(px, py, 2.1, 0, Math.PI * 2);
      }
      ctx.fill();
    }

    // Draw only focal / IDR / selected / hovered nodes with halos & pre-measured labels
    ctx.font = '700 9.5px "JetBrains Mono", monospace';
    for (let i = 0; i < focalQueue.length; i++) {
      const [n, sx, sy, depth, isHov] = focalQueue[i];
      const r = isHov ? 5.2 : n.r;
      const alpha = (0.5 + depth * 0.5) * n.alphaMul;

      if (n.isIDR || n.isSel) {
        const pulse = (this.phase * 0.85 + (n.isIDR ? 0 : 0.45)) % 1;
        const glowSz = r * 4.2;
        ctx.globalAlpha = 1;
        ctx.drawImage(n.isCritIDR ? ORB_CORAL : ORB_CYAN, sx - glowSz / 2, sy - glowSz / 2, glowSz, glowSz);
        ctx.beginPath();
        ctx.arc(sx, sy, r + pulse * 15, 0, Math.PI * 2);
        ctx.strokeStyle = n.isCritIDR
          ? `rgba(255,116,102,${(1 - pulse) * 0.82})`
          : `rgba(155,238,255,${(1 - pulse) * 0.78})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      ctx.globalAlpha = alpha;
      ctx.fillStyle = n.isIDR ? (n.isCritIDR ? '#ff7466' : '#6be0ff') : n.isSel ? '#ffffff' : n.color;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.92)';
      ctx.lineWidth = n.isIDR || n.isSel ? 1.5 : 0.9;
      ctx.stroke();

      if (n.showLabelBase || isHov || (n.showLayerLabel && depth > 0.22)) {
        const tw = n.tagW || ctx.measureText(n.tag).width;
        const lx = sx + r + 5;
        const ly = sy + 3;
        ctx.globalAlpha = 0.96;
        ctx.fillStyle = 'rgba(3, 16, 26, 0.84)';
        ctx.fillRect(lx - 3, ly - 10, tw + 6, 13);
        ctx.fillStyle = n.isCritIDR ? '#ffb3aa' : '#e6f9ff';
        ctx.fillText(n.tag, lx, ly);
      }
    }
    ctx.globalAlpha = 1;

    ctx.restore();

    // 8. Cached Fresnel rim
    ctx.drawImage(this._rimCache, 0, 0, w, h);
  }

  destroy() {
    this.destroyed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    this.canvas.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    this.canvas.removeEventListener('pointerleave', this._onPointerLeave);
    this.canvas.removeEventListener('wheel', this._onWheel);
    document.removeEventListener('visibilitychange', this._onVisibility);
    if (this.auraCanvas) {
      window.removeEventListener('resize', this._onAuraLayout);
      window.removeEventListener('scroll', this._onAuraLayout);
      this._clearAuraCanvas();
    }
    this._ro?.disconnect();
    this._io?.disconnect();
    this.canvas.remove();
  }
}
