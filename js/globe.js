/**
 * Rupiah SDR Observatory — Interactive Oceanic Telemetry Globe
 * Renders a high-DPI shaded 3D orthographic ocean sphere with:
 * - Real country polygons from world-atlas/countries-50m.json (lazy-loaded via jsDelivr CDN)
 * - Immediate oceanic graticule + 155 interactive currency beacons before/without CDN
 * - Elevated glowing geodesic arcs from Jakarta (IDR) to active comparator, Top 10, or SDR basket
 * - Drag-to-rotate with inertia, smooth fly-to camera, hover hit-testing, and zoom controls
 * - Auto-pauses rAF when hidden or off-screen for zero wasted CPU inside portfolio iframes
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
const ATLAS_URL_50M = 'https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-50m.json';
const ATLAS_URL_110M = 'https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json';

const IS_EMBEDDED = (() => { try { return window.self !== window.top; } catch (_) { return true; } })();
const PREFERS_REDUCED_MOTION = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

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
    s.addEventListener('load', () => {
      s.dataset.loaded = '1';
      resolve();
    }, { once: true });
    s.addEventListener('error', reject, { once: true });
    document.head.appendChild(s);
  });
}

function loadWorldFeatures() {
  if (sharedAtlasPromise) return sharedAtlasPromise;
  sharedAtlasPromise = (async () => {
    await loadScriptOnce(TOPO_URL);
    const primaryAtlas = IS_EMBEDDED ? ATLAS_URL_110M : ATLAS_URL_50M;
    const fallbackAtlas = IS_EMBEDDED ? ATLAS_URL_50M : ATLAS_URL_110M;
    let resp = await fetch(primaryAtlas).catch(() => null);
    if (!resp || !resp.ok) {
      resp = await fetch(fallbackAtlas);
    }
    if (!resp.ok) throw new Error(`Atlas HTTP ${resp.status}`);
    const topo = await resp.json();
    const fc = window.topojson.feature(topo, topo.objects.countries);
    return fc.features.map((f) => {
      const id = String(f.id ?? '').padStart(3, '0');
      const code = NUM_TO_CURR[id] || null;
      const geom = f.geometry;
      let rings = [];
      if (geom && geom.type === 'Polygon') {
        rings = [geom.coordinates[0]];
      } else if (geom && geom.type === 'MultiPolygon') {
        rings = geom.coordinates.map((p) => p[0]);
      }
      return { id, code, rings };
    });
  })().catch(() => null);
  return sharedAtlasPromise;
}

const DEG2RAD = Math.PI / 180;

function toRad(deg) {
  return deg * DEG2RAD;
}

function normalizeLon(lon) {
  let x = lon;
  while (x > 180) x -= 360;
  while (x < -180) x += 360;
  return x;
}

/** Orthographic projection of (lat, lon) relative to center (lat0, lon0) */
function orthoProject(lat, lon, lat0, lon0, radius, cx, cy) {
  const phi = toRad(lat);
  const lam = toRad(lon);
  const phi0 = toRad(lat0);
  const lam0 = toRad(lon0);
  const dLam = lam - lam0;
  const cosPhi = Math.cos(phi);
  const sinPhi = Math.sin(phi);
  const cosPhi0 = Math.cos(phi0);
  const sinPhi0 = Math.sin(phi0);
  const cosDLam = Math.cos(dLam);
  const cosC = sinPhi0 * sinPhi + cosPhi0 * cosPhi * cosDLam;
  const x = cx + radius * cosPhi * Math.sin(dLam);
  const y = cy - radius * (cosPhi0 * sinPhi - sinPhi0 * cosPhi * cosDLam);
  return { x, y, visible: cosC >= 0, depth: cosC };
}

/** Interpolate great-circle points between (lat1, lon1) and (lat2, lon2) */
function greatCirclePoints(lat1, lon1, lat2, lon2, steps = 36) {
  const p1 = toRad(lat1), l1 = toRad(lon1);
  const p2 = toRad(lat2), l2 = toRad(lon2);
  const v1 = [Math.cos(p1) * Math.cos(l1), Math.cos(p1) * Math.sin(l1), Math.sin(p1)];
  const v2 = [Math.cos(p2) * Math.cos(l2), Math.cos(p2) * Math.sin(l2), Math.sin(p2)];
  const dot = Math.max(-1, Math.min(1, v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2]));
  const omega = Math.acos(dot);
  const sinO = Math.sin(omega);
  const out = [];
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
    out.push({
      lat: Math.asin(z / len) / DEG2RAD,
      lon: Math.atan2(y / len, x / len) / DEG2RAD,
      t
    });
  }
  return out;
}

/** Deterministic ambient particles inside the ocean sphere (echoes Fjora's living water currents) */
const STREAM_PARTICLES = Array.from({ length: 140 }, (_, i) => {
  const seed = Math.sin(i * 12.9898) * 43758.5453;
  const r = seed - Math.floor(seed);
  const seed2 = Math.sin((i + 77) * 78.233) * 19453.123;
  const r2 = seed2 - Math.floor(seed2);
  return {
    lat: (r - 0.5) * 130,
    lon: (r2 - 0.5) * 360,
    speed: 0.03 + (i % 7) * 0.008,
    alpha: 0.14 + (i % 5) * 0.045,
    size: 0.8 + (i % 3) * 0.45
  };
});

export class RupiahGlobe {
  constructor(container, opts = {}) {
    this.container = container;
    this.onSelect = opts.onSelectCurrency || (() => {});
    this.onHover = opts.onHoverCurrency || (() => {});

    this.state = {
      layer: opts.layer || 'zscore', // 'zscore' | 'yearly' | 'top10' | 'sdr'
      year: opts.year || 2026,
      L: opts.L || 2,
      selectedCode: opts.selectedCode || 'IDR'
    };

    // Camera centered near Indonesia / Indian Ocean so IDR, Asia, Middle East, Africa, and Oceania shine immediately
    this.camLat = 6;
    this.camLon = 92;
    this.targetLat = null;
    this.targetLon = null;
    this.velLat = 0;
    this.velLon = 0;
    this.zoom = 1.0;
    this.targetZoom = 1.0;

    this.isEmbedded = IS_EMBEDDED;
    this.autoSpin = !PREFERS_REDUCED_MOTION && !IS_EMBEDDED;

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
    this.ctx = this.canvas.getContext('2d');
    this.container.appendChild(this.canvas);

    this.dpr = this.isEmbedded ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    this.width = 320;
    this.height = 320;

    this._bindEvents();
    this.resize();

    loadWorldFeatures().then((feats) => {
      if (!this.destroyed && feats) {
        this.features = feats;
        this.renderFrame();
      }
    });

    this.lastTs = performance.now();
    if (this.autoSpin) {
      this._ensureLoop();
    }
  }

  _ensureLoop() {
    if (this.rafId || this.destroyed || document.hidden || !this.isVisible) return;
    this.lastTs = performance.now();
    this.rafId = requestAnimationFrame((t) => this._loop(t));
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
      const rect = this.canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      if (this.isDragging) {
        const dx = e.clientX - this.lastX;
        const dy = e.clientY - this.lastY;
        if (Math.hypot(dx, dy) > 2) this.dragMoved = true;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        const sens = 0.28 / this.zoom;
        this.camLon = normalizeLon(this.camLon - dx * sens);
        this.camLat = Math.max(-72, Math.min(72, this.camLat + dy * sens));
        this.velLon = -dx * sens * 0.7;
        this.velLat = dy * sens * 0.7;
        this.idleTimer = 3.2;
        this.onHover(null, e.clientX, e.clientY);
        this._ensureLoop();
        return;
      }

      const hit = this._pickNode(mx, my);
      if (hit !== this.hoverCode) {
        this.hoverCode = hit;
        this.canvas.style.cursor = hit ? 'pointer' : 'grab';
        if (!this.rafId) this.renderFrame();
      }
      this.onHover(hit ? CURRENCY_BY_CODE[hit] : null, e.clientX, e.clientY);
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
        if (!this.rafId) this.renderFrame();
      }
      this.onHover(null, 0, 0);
    };

    this._onWheel = (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      this.setZoom(this.targetZoom + (e.deltaY < 0 ? 0.16 : -0.16));
    };

    this._onVisibility = () => {
      if (!document.hidden && this.isVisible && (this.autoSpin || this.isDragging || this.targetLat !== null)) {
        this._ensureLoop();
      }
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
        if (this.isVisible && (this.autoSpin || this.isDragging || this.targetLat !== null)) {
          this._ensureLoop();
        }
      },
      { threshold: 0.05 }
    );
    this._io.observe(this.container);
  }

  _pickNode(mx, my) {
    let bestCode = null;
    let bestDist = 14;
    for (let i = this.screenNodes.length - 1; i >= 0; i--) {
      const n = this.screenNodes[i];
      const d = Math.hypot(mx - n.x, my - n.y);
      if (d < Math.max(n.r + 5, 10) && d < bestDist) {
        bestDist = d;
        bestCode = n.code;
      }
    }
    return bestCode;
  }

  resize() {
    const rect = this.container.getBoundingClientRect();
    const w = Math.max(180, Math.round(rect.width));
    const h = Math.max(180, Math.round(rect.height));
    this.width = w;
    this.height = h;
    this.dpr = this.isEmbedded ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = w * this.dpr;
    this.canvas.height = h * this.dpr;
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.renderFrame();
  }

  setState(partial) {
    Object.assign(this.state, partial);
    if (partial.selectedCode) {
      const c = CURRENCY_BY_CODE[partial.selectedCode];
      if (c && partial.fly !== false) this.flyTo(c.lat, c.lon);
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

    // Smooth camera zoom
    this.zoom += (this.targetZoom - this.zoom) * Math.min(1, dt * 8);

    // Smooth camera fly-to
    if (this.targetLat !== null && this.targetLon !== null && !this.isDragging) {
      const dLon = normalizeLon(this.targetLon - this.camLon);
      const dLat = this.targetLat - this.camLat;
      this.camLon = normalizeLon(this.camLon + dLon * Math.min(1, dt * 4.8));
      this.camLat += dLat * Math.min(1, dt * 4.8);
      if (Math.hypot(dLon, dLat) < 0.25) {
        this.targetLat = null;
        this.targetLon = null;
      }
    } else if (!this.isDragging) {
      if (Math.hypot(this.velLon, this.velLat) > 0.01) {
        this.camLon = normalizeLon(this.camLon + this.velLon);
        this.camLat = Math.max(-72, Math.min(72, this.camLat + this.velLat));
        this.velLon *= 0.9;
        this.velLat *= 0.9;
      } else if (this.autoSpin && this.idleTimer <= 0) {
        // Calm gentle auto-rotation matching Fjora living feel (standalone mode only)
        this.camLon = normalizeLon(this.camLon + dt * 4.2);
      }
    }

    this.renderFrame();

    const zoomMoving = Math.abs(this.targetZoom - this.zoom) > 0.002;
    const flyMoving = this.targetLat !== null && this.targetLon !== null && !this.isDragging;
    const velMoving = !this.isDragging && Math.hypot(this.velLon, this.velLat) > 0.01;
    if (this.autoSpin || this.isDragging || zoomMoving || flyMoving || velMoving) {
      this.rafId = requestAnimationFrame((t) => this._loop(t));
    } else {
      this.zoom = this.targetZoom;
      this.velLon = 0;
      this.velLat = 0;
      this.rafId = null;
    }
  }

  _polygonFill(code) {
    if (!code) return 'rgba(13, 62, 88, 0.42)';
    const c = CURRENCY_BY_CODE[code];
    if (!c) return 'rgba(13, 62, 88, 0.42)';
    const { layer, year, L } = this.state;
    const z = c.yearly[year] ?? c.z2026;
    const cls = classifyZ(z, L);

    if (code === this.state.selectedCode && code !== 'IDR') {
      return 'rgba(155, 238, 255, 0.72)';
    }
    if (code === 'IDR') {
      return z > L ? 'rgba(255, 124, 108, 0.88)' : 'rgba(107, 224, 255, 0.85)';
    }
    if (layer === 'top10') {
      return c.isTop10 ? 'rgba(255, 122, 106, 0.62)' : 'rgba(11, 46, 68, 0.34)';
    }
    if (layer === 'sdr') {
      return c.isSDR ? 'rgba(107, 224, 255, 0.68)' : 'rgba(11, 46, 68, 0.34)';
    }
    if (cls.key === 'crit') return 'rgba(255, 116, 102, 0.56)';
    if (cls.key === 'warn') return 'rgba(56, 189, 248, 0.40)';
    if (cls.key === 'strong') return 'rgba(129, 140, 248, 0.42)';
    return 'rgba(94, 234, 212, 0.30)';
  }

  renderFrame() {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const cx = w / 2;
    const cy = h / 2;
    const baseR = Math.min(w, h) * 0.495;
    const radius = baseR * this.zoom;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);
    ctx.clearRect(0, 0, w, h);

    // Clip to circular oceanic lens
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, baseR, 0, Math.PI * 2);
    ctx.clip();

    // Deep luminous ocean base gradient (matches Fjora pen turquoise-abyssal center)
    const oceanGrad = ctx.createRadialGradient(
      cx - baseR * 0.22,
      cy - baseR * 0.24,
      baseR * 0.08,
      cx,
      cy,
      baseR * 1.1
    );
    oceanGrad.addColorStop(0, '#27a3cc');
    oceanGrad.addColorStop(0.32, '#136e97');
    oceanGrad.addColorStop(0.68, '#083a58');
    oceanGrad.addColorStop(1, '#031727');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 0, w, h);

    // Faint concentric bathymetric rings + gentle radar sweep arc
    ctx.strokeStyle = 'rgba(165, 243, 252, 0.08)';
    ctx.lineWidth = 1;
    for (let f = 0.28; f <= 0.88; f += 0.2) {
      ctx.beginPath();
      ctx.arc(cx, cy, baseR * f, 0, Math.PI * 2);
      ctx.stroke();
    }
    const sweepAngle = (this.phase * 0.42) % (Math.PI * 2);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(sweepAngle);
    const sweepGrad = ctx.createLinearGradient(0, 0, baseR, 0);
    sweepGrad.addColorStop(0, 'rgba(140, 238, 255, 0.0)');
    sweepGrad.addColorStop(0.7, 'rgba(140, 238, 255, 0.08)');
    sweepGrad.addColorStop(1, 'rgba(140, 238, 255, 0.16)');
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, baseR, -0.42, 0);
    ctx.closePath();
    ctx.fillStyle = sweepGrad;
    ctx.fill();
    ctx.restore();

    // Subtle shimmer particles drifting along ocean latitude currents
    for (let i = 0; i < STREAM_PARTICLES.length; i++) {
      const p = STREAM_PARTICLES[i];
      const lon = normalizeLon(p.lon + this.phase * p.speed * 18);
      const pr = orthoProject(p.lat, lon, this.camLat, this.camLon, radius, cx, cy);
      if (!pr.visible) continue;
      ctx.fillStyle = `rgba(186, 242, 255, ${p.alpha * (0.35 + pr.depth * 0.65)})`;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Spherical latitude / longitude graticule
    ctx.strokeStyle = 'rgba(170, 236, 255, 0.11)';
    ctx.lineWidth = 0.7;
    for (let lat = -60; lat <= 60; lat += 30) {
      ctx.beginPath();
      let started = false;
      for (let lon = -180; lon <= 180; lon += 6) {
        const pr = orthoProject(lat, lon, this.camLat, this.camLon, radius, cx, cy);
        if (pr.visible) {
          if (!started) {
            ctx.moveTo(pr.x, pr.y);
            started = true;
          } else {
            ctx.lineTo(pr.x, pr.y);
          }
        } else {
          started = false;
        }
      }
      ctx.stroke();
    }
    for (let lon = -180; lon < 180; lon += 30) {
      ctx.beginPath();
      let started = false;
      for (let lat = -85; lat <= 85; lat += 5) {
        const pr = orthoProject(lat, lon, this.camLat, this.camLon, radius, cx, cy);
        if (pr.visible) {
          if (!started) {
            ctx.moveTo(pr.x, pr.y);
            started = true;
          } else {
            ctx.lineTo(pr.x, pr.y);
          }
        } else {
          started = false;
        }
      }
      ctx.stroke();
    }

    // Real TopoJSON country polygons
    if (this.features) {
      ctx.lineWidth = 0.65;
      ctx.strokeStyle = 'rgba(198, 244, 255, 0.24)';
      for (let i = 0; i < this.features.length; i++) {
        const feat = this.features[i];
        ctx.fillStyle = this._polygonFill(feat.code);
        for (let r = 0; r < feat.rings.length; r++) {
          const ring = feat.rings[r];
          let visibleCount = 0;
          ctx.beginPath();
          let started = false;
          for (let k = 0; k < ring.length; k++) {
            const [lon, lat] = ring[k];
            const pr = orthoProject(lat, lon, this.camLat, this.camLon, radius, cx, cy);
            if (pr.visible) {
              visibleCount++;
              if (!started) {
                ctx.moveTo(pr.x, pr.y);
                started = true;
              } else {
                ctx.lineTo(pr.x, pr.y);
              }
            } else {
              // Clamp horizon edge gently so polygons near the limb stay tidy
              if (started) {
                ctx.lineTo(pr.x, pr.y);
              }
              started = false;
            }
          }
          if (visibleCount > 1) {
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
        }
      }
    }

    // Elevated glowing geodesic arcs from Jakarta (IDR)
    const idr = CURRENCY_BY_CODE.IDR;
    let arcTargets = [];
    if (this.state.layer === 'sdr') {
      arcTargets = SDR_BASKET.map((b) => CURRENCY_BY_CODE[b.code]).filter(Boolean);
    } else if (this.state.layer === 'top10') {
      arcTargets = TOP10_TABLE2.filter((t) => t.code !== 'IDR').map((t) => CURRENCY_BY_CODE[t.code]).filter(Boolean);
    } else {
      arcTargets = ['USD', 'EUR', 'IRR', 'PHP', 'JPY'].map((k) => CURRENCY_BY_CODE[k]).filter(Boolean);
      if (this.state.selectedCode && this.state.selectedCode !== 'IDR') {
        const sel = CURRENCY_BY_CODE[this.state.selectedCode];
        if (sel && !arcTargets.includes(sel)) arcTargets.push(sel);
      }
    }

    for (const target of arcTargets) {
      const pts = greatCirclePoints(idr.lat, idr.lon, target.lat, target.lon, 32);
      const isActiveArc = target.code === this.state.selectedCode;
      const isCrit = (target.yearly[this.state.year] ?? target.z2026) > this.state.L;
      ctx.beginPath();
      let started = false;
      for (const pt of pts) {
        const lift = 1 + Math.sin(pt.t * Math.PI) * (isActiveArc ? 0.14 : 0.085);
        const pr = orthoProject(pt.lat, pt.lon, this.camLat, this.camLon, radius * lift, cx, cy);
        if (pr.depth > -0.15) {
          if (!started) {
            ctx.moveTo(pr.x, pr.y);
            started = true;
          } else {
            ctx.lineTo(pr.x, pr.y);
          }
        } else {
          started = false;
        }
      }
      ctx.strokeStyle = isActiveArc
        ? 'rgba(255, 255, 255, 0.92)'
        : isCrit
          ? 'rgba(255, 134, 116, 0.6)'
          : 'rgba(130, 232, 255, 0.45)';
      ctx.lineWidth = isActiveArc ? 1.85 : 1.05;
      ctx.stroke();

      // Animated telemetry pulse traveling along the arc
      const pulseT = (this.phase * 0.35 + target.idx * 0.17) % 1;
      const idxPt = Math.min(pts.length - 1, Math.floor(pulseT * pts.length));
      const ppt = pts[idxPt];
      const lift = 1 + Math.sin(ppt.t * Math.PI) * (isActiveArc ? 0.14 : 0.085);
      const ppr = orthoProject(ppt.lat, ppt.lon, this.camLat, this.camLon, radius * lift, cx, cy);
      if (ppr.depth > 0.02) {
        ctx.fillStyle = isCrit ? '#ff9f94' : '#c8f6ff';
        ctx.beginPath();
        ctx.arc(ppr.x, ppr.y, isActiveArc ? 2.6 : 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 155 Currency Beacon Nodes
    this.screenNodes = [];
    for (const c of CURRENCIES_155) {
      const pr = orthoProject(c.lat, c.lon, this.camLat, this.camLon, radius, cx, cy);
      if (!pr.visible) continue;
      const z = c.yearly[this.state.year] ?? c.z2026;
      const cls = classifyZ(z, this.state.L);
      const isSelected = c.code === this.state.selectedCode;
      const isHovered = c.code === this.hoverCode;
      const isFocal = c.isIDR || c.isTop10 || c.isSDR || isSelected || isHovered;

      let r = isFocal ? 3.8 : 2.1;
      if (c.isIDR) r = 5.4;
      if (isSelected || isHovered) r = Math.max(r, 5.2);

      // Dim non-layer points slightly when layer is top10 or sdr
      let alpha = 0.45 + pr.depth * 0.55;
      if (this.state.layer === 'top10' && !c.isTop10 && !isSelected) alpha *= 0.25;
      if (this.state.layer === 'sdr' && !c.isSDR && !c.isIDR && !isSelected) alpha *= 0.25;

      // Pulsing ring on IDR & selected currency
      if (c.isIDR || isSelected) {
        const pulse = (this.phase * 0.9 + (c.isIDR ? 0 : 0.45)) % 1;
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, r + pulse * 14, 0, Math.PI * 2);
        ctx.strokeStyle = c.isIDR
          ? z > this.state.L
            ? `rgba(255, 116, 102, ${(1 - pulse) * 0.8})`
            : `rgba(107, 224, 255, ${(1 - pulse) * 0.8})`
          : `rgba(155, 238, 255, ${(1 - pulse) * 0.72})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      ctx.globalAlpha = alpha;
      ctx.fillStyle = c.isIDR
        ? z > this.state.L
          ? '#ff7466'
          : '#6be0ff'
        : isSelected
          ? '#ffffff'
          : cls.color;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, r, 0, Math.PI * 2);
      ctx.fill();

      if (isFocal) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.lineWidth = c.isIDR || isSelected ? 1.5 : 0.9;
        ctx.stroke();
      }

      // Crisp inline label for visible focal anchors
      const showLabel =
        c.isIDR ||
        isSelected ||
        isHovered ||
        (this.state.layer === 'sdr' && c.isSDR && pr.depth > 0.2) ||
        (this.state.layer === 'top10' && c.isTop10 && pr.depth > 0.25);

      if (showLabel) {
        ctx.globalAlpha = 0.96;
        ctx.font = '700 9.5px "JetBrains Mono", monospace';
        const tag = `${c.code} ${fmtZ(z, 2)}`;
        const tw = ctx.measureText(tag).width;
        const lx = pr.x + r + 5;
        const ly = pr.y + 3;
        ctx.fillStyle = 'rgba(3, 16, 26, 0.78)';
        ctx.beginPath();
        ctx.roundRect(lx - 4, ly - 10, tw + 8, 14, 5);
        ctx.fill();
        ctx.fillStyle = c.isIDR && z > this.state.L ? '#ffb3aa' : '#e6f9ff';
        ctx.fillText(tag, lx, ly);
      }

      ctx.globalAlpha = 1;
      this.screenNodes.push({ code: c.code, x: pr.x, y: pr.y, r, depth: pr.depth });
    }

    // Subtle specular glass highlight & soft inner Fresnel rim
    const rimGrad = ctx.createRadialGradient(
      cx - baseR * 0.25,
      cy - baseR * 0.28,
      baseR * 0.55,
      cx,
      cy,
      baseR
    );
    rimGrad.addColorStop(0, 'rgba(255, 255, 255, 0.04)');
    rimGrad.addColorStop(0.75, 'rgba(0, 0, 0, 0)');
    rimGrad.addColorStop(0.95, 'rgba(130, 232, 255, 0.26)');
    rimGrad.addColorStop(1, 'rgba(255, 255, 255, 0.52)');
    ctx.fillStyle = rimGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.restore();
    ctx.restore();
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
