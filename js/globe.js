/**
 * Rupiah Performance — Zero-Lag 60FPS Oceanic Globe
 * - Uses lightweight world-atlas countries-110m.json (~3.5k vertices, ~14x faster than 50m)
 * - Precomputes 3D unit Cartesian vectors + ring centroids ONCE on load
 * - Projects every frame with a 3x3 rotation matrix (zero per-vertex sin/cos)
 * - Caches static ocean gradient & Fresnel specular rim on offscreen canvases (rebuilt only on resize)
 * - Capped DPR (<= 1.5), 45 lightweight ambient water currents, pauses automatically when hidden/off-screen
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

/** Precompute unit 3D vectors for a ring and its bounding centroid */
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
    sx += x;
    sy += y;
    sz += z;
  }
  const mag = Math.hypot(sx, sy, sz) || 1;
  return { vecs, count: len, cx: sx / mag, cy: sy / mag, cz: sz / mag };
}

/** Precompute graticule lines as Float32Arrays */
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

/** Precompute unit 3D vectors for all 155 currencies */
const CURR_VEC = new Map(CURRENCIES_155.map((c) => [c.code, latLonToUnit(c.lat, c.lon)]));

/** Precompute elevated great-circle arc point arrays from IDR to any target */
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
  const arr = new Float32Array((steps + 1) * 4); // x, y, z, lift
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
    arr[i * 4 + 3] = Math.sin(t * Math.PI); // arch lift factor [0..1]
  }
  const out = { arr, count: steps + 1 };
  arcCache.set(targetCode, out);
  return out;
}

/** Lightweight ambient ocean current specks (45 instead of 140 for silky 60fps) */
const STREAM_PARTICLES = Array.from({ length: 45 }, (_, i) => {
  const s1 = Math.sin(i * 12.9898) * 43758.5453;
  const s2 = Math.sin((i + 77) * 78.233) * 19453.123;
  return {
    lat: (s1 - Math.floor(s1) - 0.5) * 125,
    lon: (s2 - Math.floor(s2) - 0.5) * 360,
    speed: 3.5 + (i % 6) * 0.9,
    alpha: 0.16 + (i % 4) * 0.05,
    size: 0.9 + (i % 3) * 0.4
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
    this.phase = 0;
    this.destroyed = false;
    this.isVisible = true;
    this.rafId = null;

    this.canvas = document.createElement('canvas');
    this.canvas.setAttribute('aria-label', 'Interactive globe comparing Indonesian Rupiah against 155 global currencies');
    this.ctx = this.canvas.getContext('2d', { alpha: true });
    this.container.appendChild(this.canvas);

    // Offscreen caches for static ocean sphere and Fresnel rim
    this._oceanCache = document.createElement('canvas');
    this._rimCache = document.createElement('canvas');

    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.width = 300;
    this.height = 300;

    this._bindEvents();
    this.resize();

    loadWorldFeatures().then((feats) => {
      if (!this.destroyed && feats) {
        this.features = feats;
        this.renderFrame();
      }
    });

    this.lastTs = performance.now();
    this._ensureLoop();
  }

  _buildStaticCaches() {
    const w = this.width;
    const h = this.height;
    const cx = w / 2;
    const cy = h / 2;
    const baseR = Math.min(w, h) * 0.495;
    const cw = Math.round(w * this.dpr);
    const ch = Math.round(h * this.dpr);

    // Ocean gradient + concentric bathymetric rings
    this._oceanCache.width = cw;
    this._oceanCache.height = ch;
    const octx = this._oceanCache.getContext('2d');
    octx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    octx.clearRect(0, 0, w, h);
    octx.beginPath();
    octx.arc(cx, cy, baseR, 0, Math.PI * 2);
    octx.clip();
    const grad = octx.createRadialGradient(
      cx - baseR * 0.22, cy - baseR * 0.24, baseR * 0.06,
      cx, cy, baseR * 1.08
    );
    grad.addColorStop(0, '#32b8df');
    grad.addColorStop(0.28, '#167aa4');
    grad.addColorStop(0.65, '#093e5d');
    grad.addColorStop(1, '#031726');
    octx.fillStyle = grad;
    octx.fillRect(0, 0, w, h);
    octx.strokeStyle = 'rgba(180, 244, 255, 0.09)';
    octx.lineWidth = 1;
    for (let f = 0.28; f <= 0.88; f += 0.2) {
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
      cx - baseR * 0.22, cy - baseR * 0.26, baseR * 0.56,
      cx, cy, baseR
    );
    rim.addColorStop(0, 'rgba(255, 255, 255, 0.06)');
    rim.addColorStop(0.76, 'rgba(0, 0, 0, 0)');
    rim.addColorStop(0.95, 'rgba(145, 238, 255, 0.30)');
    rim.addColorStop(1, 'rgba(255, 255, 255, 0.58)');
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
      const hit = this._pickNode(e.clientX - rect.left, e.clientY - rect.top);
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
        const hit = this._pickNode(e.clientX - rect.left, e.clientY - rect.top);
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
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      this.setZoom(this.targetZoom + (e.deltaY < 0 ? 0.16 : -0.16));
    };

    this._onVisibility = () => {
      if (!document.hidden && this.isVisible) this._ensureLoop();
    };

    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    this.canvas.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    this.canvas.addEventListener('pointerleave', this._onPointerLeave);
    this.canvas.addEventListener('wheel', this._onWheel, { passive: false });
    document.addEventListener('visibilitychange', this._onVisibility);

    this._ro = new ResizeObserver(() => this.resize());
    this._ro.observe(this.container);

    this._io = new IntersectionObserver(
      (entries) => {
        this.isVisible = entries.some((en) => en.isIntersecting);
        if (this.isVisible) this._ensureLoop();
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
    let bestDistSq = 196; // 14^2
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

  resize() {
    const rect = this.container.getBoundingClientRect();
    const w = Math.max(160, Math.round(rect.width));
    const h = Math.max(160, Math.round(rect.height));
    if (w === this.width && h === this.height && this._oceanCache.width > 0) return;
    this.width = w;
    this.height = h;
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this._buildStaticCaches();
    this.renderFrame();
  }

  setState(partial) {
    Object.assign(this.state, partial);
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
    this.targetZoom = Math.max(0.88, Math.min(1.65, val));
    this.idleTimer = 3.0;
    this._ensureLoop();
  }

  _loop(ts) {
    if (this.destroyed || document.hidden || !this.isVisible) {
      this.rafId = null;
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;
    this.phase += dt;
    if (this.idleTimer > 0) this.idleTimer -= dt;

    this.zoom += (this.targetZoom - this.zoom) * Math.min(1, dt * 8);

    if (this.targetLat !== null && this.targetLon !== null && !this.isDragging) {
      const dLon = normalizeLon(this.targetLon - this.camLon);
      const dLat = this.targetLat - this.camLat;
      this.camLon = normalizeLon(this.camLon + dLon * Math.min(1, dt * 5));
      this.camLat += dLat * Math.min(1, dt * 5);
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
        this.camLon = normalizeLon(this.camLon + dt * 3.6);
      }
    }

    this.renderFrame();
    this.rafId = requestAnimationFrame((t) => this._loop(t));
  }

  _polygonFill(code) {
    if (!code) return 'rgba(13, 64, 92, 0.38)';
    const c = CURRENCY_BY_CODE[code];
    if (!c) return 'rgba(13, 64, 92, 0.38)';
    const { layer, year, L } = this.state;
    const z = c.yearly[year] ?? c.z2026;
    const cls = classifyZ(z, L);

    if (code === this.state.selectedCode && code !== 'IDR') return 'rgba(165, 240, 255, 0.72)';
    if (code === 'IDR') return z > L ? 'rgba(255, 124, 108, 0.88)' : 'rgba(107, 224, 255, 0.85)';
    if (layer === 'top10') return c.isTop10 ? 'rgba(255, 122, 106, 0.62)' : 'rgba(11, 46, 68, 0.32)';
    if (layer === 'sdr') return c.isSDR ? 'rgba(107, 224, 255, 0.68)' : 'rgba(11, 46, 68, 0.32)';
    if (cls.key === 'crit') return 'rgba(255, 116, 102, 0.56)';
    if (cls.key === 'warn') return 'rgba(56, 189, 248, 0.42)';
    if (cls.key === 'strong') return 'rgba(129, 140, 248, 0.42)';
    return 'rgba(94, 234, 212, 0.32)';
  }

  renderFrame() {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const cx = w / 2;
    const cy = h / 2;
    const baseR = Math.min(w, h) * 0.495;
    const radius = baseR * this.zoom;

    // Precompute camera orthonormal basis once per frame
    const p0 = this.camLat * DEG2RAD;
    const l0 = this.camLon * DEG2RAD;
    const sp0 = Math.sin(p0), cp0 = Math.cos(p0);
    const sl0 = Math.sin(l0), cl0 = Math.cos(l0);
    // Forward (facing camera), Right (screen +x), Up (screen -y)
    const fx = cp0 * cl0, fy = cp0 * sl0, fz = sp0;
    const rx = -sl0, ry = cl0;
    const ux = -sp0 * cl0, uy = -sp0 * sl0, uz = cp0;

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // 1. Blit cached ocean sphere
    ctx.drawImage(this._oceanCache, 0, 0, w, h);

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, baseR, 0, Math.PI * 2);
    ctx.clip();

    // 2. Ambient drifting water flecks
    ctx.fillStyle = 'rgba(198, 244, 255, 0.24)';
    for (let i = 0; i < STREAM_PARTICLES.length; i++) {
      const p = STREAM_PARTICLES[i];
      const [px, py, pz] = latLonToUnit(p.lat, p.lon + this.phase * p.speed);
      if (px * fx + py * fy + pz * fz < 0.05) continue;
      ctx.beginPath();
      ctx.arc(cx + radius * (px * rx + py * ry), cy - radius * (px * ux + py * uy + pz * uz), p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Lightweight graticule
    ctx.strokeStyle = 'rgba(175, 238, 255, 0.11)';
    ctx.lineWidth = 0.65;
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

    // 4. Real TopoJSON polygons (fast 3x3 matrix + centroid cull)
    if (this.features) {
      ctx.lineWidth = 0.6;
      ctx.strokeStyle = 'rgba(204, 246, 255, 0.24)';
      for (let i = 0; i < this.features.length; i++) {
        const feat = this.features[i];
        let pathOpen = false;
        ctx.fillStyle = this._polygonFill(feat.code);
        for (let r = 0; r < feat.rings.length; r++) {
          const ring = feat.rings[r];
          // Early back-hemisphere cull
          if (ring.cx * fx + ring.cy * fy + ring.cz * fz < -0.32) continue;
          const vecs = ring.vecs;
          let started = false;
          let vis = 0;
          ctx.beginPath();
          for (let k = 0; k < ring.count; k++) {
            const vx = vecs[k * 3], vy = vecs[k * 3 + 1], vz = vecs[k * 3 + 2];
            const depth = vx * fx + vy * fy + vz * fz;
            if (depth >= -0.02) {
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
            ctx.fill();
            ctx.stroke();
            pathOpen = true;
          }
        }
        void pathOpen;
      }
    }

    // 5. Elevated geodesic arcs from IDR
    let arcTargets;
    if (this.state.layer === 'sdr') {
      arcTargets = SDR_BASKET.map((b) => b.code);
    } else if (this.state.layer === 'top10') {
      arcTargets = TOP10_TABLE2.filter((t) => t.code !== 'IDR').map((t) => t.code);
    } else {
      arcTargets = ['USD', 'EUR', 'IRR', 'PHP', 'JPY'];
      if (this.state.selectedCode && this.state.selectedCode !== 'IDR' && !arcTargets.includes(this.state.selectedCode)) {
        arcTargets.push(this.state.selectedCode);
      }
    }

    for (let a = 0; a < arcTargets.length; a++) {
      const code = arcTargets[a];
      const arc = getArcVecs(code);
      const target = CURRENCY_BY_CODE[code];
      if (!arc || !target) continue;
      const isAct = code === this.state.selectedCode;
      const isCrit = (target.yearly[this.state.year] ?? target.z2026) > this.state.L;
      const { arr, count } = arc;
      const liftAmp = isAct ? 0.14 : 0.085;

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
      ctx.strokeStyle = isAct ? 'rgba(255,255,255,0.92)' : isCrit ? 'rgba(255,134,116,0.58)' : 'rgba(140,235,255,0.46)';
      ctx.lineWidth = isAct ? 1.8 : 1.0;
      ctx.stroke();

      // Traveling pulse dot
      const pulseT = (this.phase * 0.34 + a * 0.19) % 1;
      const pi = Math.min(count - 1, Math.floor(pulseT * count));
      const pvx = arr[pi * 4], pvy = arr[pi * 4 + 1], pvz = arr[pi * 4 + 2], plf = arr[pi * 4 + 3];
      if (pvx * fx + pvy * fy + pvz * fz > 0.02) {
        const rr = radius * (1 + plf * liftAmp);
        ctx.fillStyle = isCrit ? '#ffa69c' : '#d2f7ff';
        ctx.beginPath();
        ctx.arc(cx + rr * (pvx * rx + pvy * ry), cy - rr * (pvx * ux + pvy * uy + pvz * uz), isAct ? 2.5 : 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 6. Currency beacon nodes
    this.screenNodes.length = 0;
    const { layer, year, L, selectedCode } = this.state;
    for (let i = 0; i < CURRENCIES_155.length; i++) {
      const c = CURRENCIES_155[i];
      const v = CURR_VEC.get(c.code);
      const depth = v[0] * fx + v[1] * fy + v[2] * fz;
      if (depth < 0) continue;
      const sx = cx + radius * (v[0] * rx + v[1] * ry);
      const sy = cy - radius * (v[0] * ux + v[1] * uy + v[2] * uz);

      const z = c.yearly[year] ?? c.z2026;
      const cls = classifyZ(z, L);
      const isSel = c.code === selectedCode;
      const isHov = c.code === this.hoverCode;
      const isFocal = c.isIDR || c.isTop10 || c.isSDR || isSel || isHov;

      let r = c.isIDR ? 5.2 : isSel || isHov ? 5.0 : isFocal ? 3.7 : 2.0;
      let alpha = 0.48 + depth * 0.52;
      if (layer === 'top10' && !c.isTop10 && !isSel) alpha *= 0.24;
      if (layer === 'sdr' && !c.isSDR && !c.isIDR && !isSel) alpha *= 0.24;

      if (c.isIDR || isSel) {
        const pulse = (this.phase * 0.85 + (c.isIDR ? 0 : 0.45)) % 1;
        ctx.beginPath();
        ctx.arc(sx, sy, r + pulse * 13, 0, Math.PI * 2);
        ctx.strokeStyle = c.isIDR && z > L
          ? `rgba(255,116,102,${(1 - pulse) * 0.78})`
          : `rgba(155,238,255,${(1 - pulse) * 0.74})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      ctx.globalAlpha = alpha;
      ctx.fillStyle = c.isIDR ? (z > L ? '#ff7466' : '#6be0ff') : isSel ? '#ffffff' : cls.color;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();

      if (isFocal) {
        ctx.strokeStyle = 'rgba(255,255,255,0.92)';
        ctx.lineWidth = c.isIDR || isSel ? 1.5 : 0.9;
        ctx.stroke();
      }

      if (c.isIDR || isSel || isHov || (layer === 'sdr' && c.isSDR && depth > 0.22) || (layer === 'top10' && c.isTop10 && depth > 0.28)) {
        ctx.globalAlpha = 0.96;
        ctx.font = '700 9.5px "JetBrains Mono", monospace';
        const tag = `${c.code} ${fmtZ(z, 2)}`;
        const tw = ctx.measureText(tag).width;
        const lx = sx + r + 5;
        const ly = sy + 3;
        ctx.fillStyle = 'rgba(3, 16, 26, 0.8)';
        ctx.fillRect(lx - 3, ly - 10, tw + 6, 13);
        ctx.fillStyle = c.isIDR && z > L ? '#ffb3aa' : '#e6f9ff';
        ctx.fillText(tag, lx, ly);
      }

      ctx.globalAlpha = 1;
      this.screenNodes.push({ code: c.code, x: sx, y: sy, r });
    }

    ctx.restore();

    // 7. Blit cached specular glass rim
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
    this._ro?.disconnect();
    this._io?.disconnect();
    this.canvas.remove();
  }
}
