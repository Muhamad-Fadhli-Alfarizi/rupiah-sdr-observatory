/**
 * Desktop-only, opt-in muted orthographic globe (loaded ONLY on button click).
 * - No auto-rotation (drag manually to explore)
 * - Reads live CSS color tokens
 * - Pauses off-screen via IntersectionObserver
 * - Lazy-fetches world-atlas countries-110m on demand (graceful offline fallback)
 */

const TOPO_URL = 'https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/dist/topojson-client.min.js';
const ATLAS_URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json';

let atlasPromise = null;
function loadScript(src) {
  return new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = res;
    s.onerror = rej;
    document.head.appendChild(s);
  });
}

function getAtlas() {
  if (atlasPromise) return atlasPromise;
  atlasPromise = (async () => {
    await loadScript(TOPO_URL);
    const resp = await fetch(ATLAS_URL);
    if (!resp.ok) throw new Error('Atlas fetch failed');
    const topo = await resp.json();
    return window.topojson.feature(topo, topo.objects.countries).features;
  })().catch(() => null);
  return atlasPromise;
}

const DEG = Math.PI / 180;
function proj(lat, lon, lat0, lon0, r, cx, cy) {
  const p = lat * DEG, l = lon * DEG, p0 = lat0 * DEG, l0 = lon0 * DEG;
  const dl = l - l0;
  const cc = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(dl);
  return {
    x: cx + r * Math.cos(p) * Math.sin(dl),
    y: cy - r * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(dl)),
    vis: cc >= 0
  };
}

export function mountOptInGlobe(container, currencies, L) {
  const size = 340;
  const canvas = document.createElement('canvas');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  canvas.style.width = `${size}px`;
  canvas.style.height = `${size}px`;
  canvas.setAttribute('aria-label', 'Globe sebaran skor Z 155 mata uang (seret untuk memutar)');
  container.innerHTML = '';
  container.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  let lat0 = 6;
  let lon0 = 100;
  let dragging = false;
  let lx = 0;
  let ly = 0;
  let features = null;
  let visible = true;

  function draw() {
    if (!visible) return;
    const cs = getComputedStyle(document.documentElement);
    const col = (v, fb) => cs.getPropertyValue(v).trim() || fb;
    const bg = col('--surface-subtle', '#F3F0EA');
    const border = col('--border', '#E4E0D8');
    const idr = col('--idr', '#1F3A5F');
    const ucl = col('--ucl', '#B42318');
    const peer = col('--peer', '#9AA3AF');
    const cx = size / 2, cy = size / 2, r = size * 0.46;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, size, size);

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.strokeStyle = border;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.save();
    ctx.clip();

    // Subtle graticule
    ctx.strokeStyle = border;
    ctx.lineWidth = 0.6;
    for (let lat = -60; lat <= 60; lat += 30) {
      ctx.beginPath();
      let st = false;
      for (let lon = -180; lon <= 180; lon += 10) {
        const pt = proj(lat, lon, lat0, lon0, r, cx, cy);
        if (pt.vis) { st ? ctx.lineTo(pt.x, pt.y) : ctx.moveTo(pt.x, pt.y); st = true; } else st = false;
      }
      ctx.stroke();
    }

    // Muted coastlines if loaded
    if (features) {
      ctx.strokeStyle = peer;
      ctx.fillStyle = col('--surface', '#FFFFFF');
      ctx.lineWidth = 0.5;
      for (const f of features) {
        const g = f.geometry;
        if (!g) continue;
        const polys = g.type === 'Polygon' ? [g.coordinates[0]] : g.type === 'MultiPolygon' ? g.coordinates.map((p) => p[0]) : [];
        for (const ring of polys) {
          ctx.beginPath();
          let any = false, st = false;
          for (const [lon, lat] of ring) {
            const pt = proj(lat, lon, lat0, lon0, r, cx, cy);
            if (pt.vis) { any = true; st ? ctx.lineTo(pt.x, pt.y) : ctx.moveTo(pt.x, pt.y); st = true; } else st = false;
          }
          if (any) { ctx.closePath(); ctx.fill(); ctx.stroke(); }
        }
      }
    }

    // Currency dots
    for (const c of currencies) {
      const pt = proj(c.lat, c.lon, lat0, lon0, r, cx, cy);
      if (!pt.vis) continue;
      const over = c.z > L;
      ctx.fillStyle = c.isIDR ? idr : over ? ucl : peer;
      const sz = c.isIDR ? 5.5 : over ? 4 : 2.3;
      if (c.isIDR || over) {
        ctx.beginPath();
        ctx.moveTo(pt.x, pt.y - sz);
        ctx.lineTo(pt.x + sz, pt.y);
        ctx.lineTo(pt.x, pt.y + sz);
        ctx.lineTo(pt.x - sz, pt.y);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, sz, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
    ctx.restore();
  }

  canvas.addEventListener('pointerdown', (e) => { dragging = true; lx = e.clientX; ly = e.clientY; canvas.setPointerCapture?.(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    lon0 -= (e.clientX - lx) * 0.4;
    lat0 = Math.max(-70, Math.min(70, lat0 + (e.clientY - ly) * 0.4));
    lx = e.clientX; ly = e.clientY;
    draw();
  });
  window.addEventListener('pointerup', () => { dragging = false; });

  const io = new IntersectionObserver((en) => {
    visible = en.some((x) => x.isIntersecting);
    if (visible) draw();
  });
  io.observe(canvas);

  draw();
  getAtlas().then((f) => { if (f) { features = f; draw(); } });

  return {
    redraw: draw,
    destroy: () => { io.disconnect(); container.innerHTML = ''; }
  };
}
