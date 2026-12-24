/**
 * Rupiah SDR Observatory — Interactive SVG Charts & Telemetry Gauges
 * Combines Fjora's luminous capsule bars / concentric radial arcs with publication-grade
 * Statistical Process Control (SPC) clarity: dynamic L bounds, zero-distortion scales,
 * crisp direct annotations, and transparent exact-vs-digitized markers.
 */

import {
  CURRENCIES_FIG2_ORDER,
  IDR_MONTHLY_SERIES,
  SDR_BASKET,
  TOP10_TABLE2,
  YEARLY_REGIMES,
  classifyZ,
  computeBandCounts,
  computeControlLimits,
  fmtIDR,
  fmtZ,
  twoSidedConfidencePct
} from './paper-data.js';

function el(tag, attrs = {}, text = null) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, String(v));
  }
  if (text !== null) node.textContent = text;
  return node;
}

/**
 * 1. Concentric Radial Arc Gauge (Fjora "Stock Mix" twin)
 */
export function renderRadialMix(svgContainer, legendContainer, mode = 'sdr', year = 2026, L = 2) {
  let items = [];
  let centerBig = '';
  let centerSmall = '';

  if (mode === 'sdr') {
    centerBig = '100%';
    centerSmall = 'SDR BASKET';
    items = SDR_BASKET.map((b) => ({
      label: `${b.code} · ${b.name}`,
      short: b.code,
      pct: b.weight,
      color: b.color
    }));
  } else {
    const counts = computeBandCounts(year, L);
    centerBig = String(counts.total);
    centerSmall = `${year} FX`;
    items = [
      { label: 'Resilient (≤ CL)', pct: (counts.safe / counts.total) * 100, count: counts.safe, color: '#5EEAD4' },
      { label: 'Elevated (CL–UCL)', pct: (counts.warn / counts.total) * 100, count: counts.warn, color: '#6BE0FF' },
      { label: `Out of Control (> ${L}σ)`, pct: (counts.crit / counts.total) * 100, count: counts.crit, color: '#FF7466' },
      { label: `Strong Outlier (< −${L}σ)`, pct: (counts.strong / counts.total) * 100, count: counts.strong, color: '#818CF8' }
    ].filter((x) => x.count > 0 || x.label.startsWith('Out'));
  }

  const size = 122;
  const cx = size / 2;
  const cy = size / 2;
  const svg = el('svg', { viewBox: `0 0 ${size} ${size}`, width: '100%', height: '100%' });

  // Outer faint radar ring
  svg.appendChild(
    el('circle', {
      cx,
      cy,
      r: 55,
      fill: 'none',
      stroke: 'rgba(140, 224, 250, 0.08)',
      'stroke-width': 1
    })
  );

  // Draw up to 4 concentric arcs cleanly spaced with generous center room
  const ringItems = items.slice(0, 4);
  const startR = 52;
  const stepR = 6.2;
  ringItems.forEach((it, idx) => {
    const r = startR - idx * stepR;
    const circ = 2 * Math.PI * r;
    const trackLen = circ * 0.78;
    const valLen = Math.max(4, (Math.min(100, it.pct) / 100) * trackLen);

    // Background track
    svg.appendChild(
      el('circle', {
        cx,
        cy,
        r,
        fill: 'none',
        stroke: 'rgba(255, 255, 255, 0.07)',
        'stroke-width': 4.2,
        'stroke-linecap': 'round',
        'stroke-dasharray': `${trackLen} ${circ}`,
        transform: `rotate(130 ${cx} ${cy})`
      })
    );

    // Active luminous arc
    const arc = el('circle', {
      cx,
      cy,
      r,
      fill: 'none',
      stroke: it.color,
      'stroke-width': 4.2,
      'stroke-linecap': 'round',
      'stroke-dasharray': `${valLen} ${circ}`,
      transform: `rotate(130 ${cx} ${cy})`,
      style: 'transition: stroke-dasharray 0.55s cubic-bezier(0.22,1,0.36,1); filter: drop-shadow(0 0 4px rgba(107,224,255,0.28));'
    });
    svg.appendChild(arc);
  });

  svg.appendChild(
    el('text', {
      x: cx,
      y: cy - 2,
      'text-anchor': 'middle',
      fill: '#F4FBFF',
      'font-size': 14.5,
      'font-weight': 800,
      'font-family': 'Inter, sans-serif'
    }, centerBig)
  );
  svg.appendChild(
    el('text', {
      x: cx,
      y: cy + 9.5,
      'text-anchor': 'middle',
      fill: '#93B0C2',
      'font-size': 6.3,
      'font-weight': 700,
      'letter-spacing': '0.07em'
    }, centerSmall)
  );

  svgContainer.innerHTML = '';
  svgContainer.appendChild(svg);

  legendContainer.innerHTML = items
    .map(
      (it) => `
      <div class="radial-leg-row">
        <div class="radial-leg-label">
          <i style="background:${it.color}; box-shadow:0 0 6px ${it.color}"></i>
          <span title="${it.label}">${mode === 'sdr' ? it.short : it.label.replace(/\s*\(.*\)/, '')}</span>
        </div>
        <span class="radial-leg-val tabular">${mode === 'sdr' ? `${it.pct.toFixed(1)}%` : `${it.count}`}</span>
      </div>`
    )
    .join('');
}

/**
 * 2. Glowing Capsule Bar Chart (Fjora "Harvest Plan" twin)
 */
export function renderCapsuleTrajectory(container, mode, state, onSelect) {
  const w = Math.max(280, Math.round(container.clientWidth || 380));
  const h = 132;
  const padL = 34;
  const padR = 12;
  const padT = 26;
  const padB = 22;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  let bars = [];
  let maxVal = 4.2;
  let minVal = 0;
  let uclVal = state.L;
  let showZero = false;

  if (mode === 'top10') {
    bars = TOP10_TABLE2.map((d) => ({
      key: d.code,
      label: d.code,
      value: d.z,
      active: d.code === (state.selectedCode && TOP10_TABLE2.some((x) => x.code === state.selectedCode) ? state.selectedCode : 'IDR'),
      isIDR: d.code === 'IDR',
      tip: `${d.code} · Z ${fmtZ(d.z, 2)}`,
      crit: d.z > state.L
    }));
    maxVal = 4.15;
    minVal = 0;
    uclVal = state.L;
  } else if (mode === 'annual') {
    bars = YEARLY_REGIMES.map((y) => ({
      key: String(y.year),
      label: String(y.year),
      value: y.idrZ,
      active: y.year === state.year,
      isIDR: true,
      tip: `${y.year} · Z ${fmtZ(y.idrZ, 2)}`,
      crit: y.idrZ > state.L
    }));
    maxVal = 3.1;
    minVal = -1.2;
    uclVal = state.L;
    showZero = true;
  } else {
    // monthly12: last 12 months through Apr 2026
    const slice = IDR_MONTHLY_SERIES.slice(-12);
    const baseLimits = computeControlLimits(IDR_MONTHLY_SERIES.map((d) => d.idr), state.L);
    bars = slice.map((m) => ({
      key: m.date,
      label: m.shortLabel,
      value: m.idr,
      active: m.date === '2026-04-30',
      isIDR: true,
      tip: `${m.label} · ${Math.round(m.idr).toLocaleString()}`,
      crit: m.idr > baseLimits.ucl
    }));
    minVal = 21200;
    maxVal = Math.max(24500, baseLimits.ucl + 350);
    uclVal = baseLimits.ucl;
  }

  const yMap = (v) => padT + plotH - ((v - minVal) / (maxVal - minVal)) * plotH;
  const zeroY = showZero ? yMap(0) : padT + plotH;

  const svg = el('svg', { viewBox: `0 0 ${w} ${h}`, width: '100%', height: '100%', style: 'overflow:visible;' });
  const defs = el('defs');
  const gradCyan = el('linearGradient', { id: 'capCyan', x1: 0, y1: 0, x2: 0, y2: 1 });
  gradCyan.appendChild(el('stop', { offset: '0%', 'stop-color': '#BDF6FF' }));
  gradCyan.appendChild(el('stop', { offset: '100%', 'stop-color': '#38BDF8' }));
  const gradCrit = el('linearGradient', { id: 'capCrit', x1: 0, y1: 0, x2: 0, y2: 1 });
  gradCrit.appendChild(el('stop', { offset: '0%', 'stop-color': '#FFD1C7' }));
  gradCrit.appendChild(el('stop', { offset: '100%', 'stop-color': '#FF6B5E' }));
  const gradDim = el('linearGradient', { id: 'capDim', x1: 0, y1: 0, x2: 0, y2: 1 });
  gradDim.appendChild(el('stop', { offset: '0%', 'stop-color': 'rgba(205,232,245,0.68)' }));
  gradDim.appendChild(el('stop', { offset: '100%', 'stop-color': 'rgba(92,138,162,0.42)' }));
  defs.appendChild(gradCyan);
  defs.appendChild(gradCrit);
  defs.appendChild(gradDim);
  svg.appendChild(defs);

  // Subtle horizontal grid ticks
  const ticks = mode === 'monthly12' ? [22000, 23000, 24000] : mode === 'annual' ? [-1, 0, 1, 2, 3] : [0, 1, 2, 3, 4];
  ticks.forEach((tv) => {
    const ty = yMap(tv);
    if (ty < padT - 4 || ty > padT + plotH + 2) return;
    svg.appendChild(
      el('line', {
        x1: padL,
        x2: w - padR,
        y1: ty,
        y2: ty,
        stroke: tv === 0 && showZero ? 'rgba(140,224,250,0.28)' : 'rgba(255,255,255,0.055)',
        'stroke-width': 1
      })
    );
    svg.appendChild(
      el('text', {
        x: padL - 6,
        y: ty + 3,
        'text-anchor': 'end',
        fill: '#6E8BA0',
        'font-size': 8.5,
        'font-family': 'JetBrains Mono, monospace'
      }, mode === 'monthly12' ? `${(tv / 1000).toFixed(0)}k` : `${tv}`)
    );
  });

  // Dynamic UCL dashed reference line
  const uclY = yMap(uclVal);
  if (uclY >= padT - 2 && uclY <= padT + plotH + 2) {
    svg.appendChild(
      el('line', {
        x1: padL,
        x2: w - padR,
        y1: uclY,
        y2: uclY,
        stroke: state.L >= 3 ? 'rgba(94, 234, 212, 0.7)' : 'rgba(255, 116, 102, 0.72)',
        'stroke-width': 1.2,
        'stroke-dasharray': '4 3'
      })
    );
    svg.appendChild(
      el('text', {
        x: w - padR,
        y: uclY - 4,
        'text-anchor': 'end',
        fill: state.L >= 3 ? '#5EEAD4' : '#FF9F94',
        'font-size': 8.5,
        'font-weight': 700,
        'font-family': 'JetBrains Mono, monospace'
      }, `UCL ${mode === 'monthly12' ? Math.round(uclVal).toLocaleString() : `(+${state.L.toFixed(1)}σ)`}`)
    );
  }

  const slotW = plotW / bars.length;
  const barW = Math.min(20, Math.max(8, slotW * 0.44));
  let activeTipInfo = null;

  bars.forEach((b, i) => {
    const cx = padL + slotW * i + slotW / 2;
    const x = cx - barW / 2;

    // Full-height capsule background track
    svg.appendChild(
      el('rect', {
        x,
        y: padT,
        width: barW,
        height: plotH,
        rx: barW / 2,
        fill: 'rgba(255, 255, 255, 0.045)'
      })
    );

    const valY = yMap(b.value);
    const barTop = Math.min(valY, zeroY);
    const barH = Math.max(5, Math.abs(zeroY - valY));

    const rect = el('rect', {
      x,
      y: barTop,
      width: barW,
      height: barH,
      rx: barW / 2,
      fill: b.active ? (b.crit ? 'url(#capCrit)' : 'url(#capCyan)') : 'url(#capDim)',
      style: `cursor:pointer; transition: all 0.25s; ${b.active ? (b.crit ? 'filter:drop-shadow(0 0 8px rgba(255,116,102,0.55));' : 'filter:drop-shadow(0 0 8px rgba(107,224,255,0.58));') : ''}`
    });
    rect.addEventListener('click', () => onSelect?.(mode, b.key));
    svg.appendChild(rect);

    const label = el('text', {
      x: cx,
      y: h - 5,
      'text-anchor': 'middle',
      fill: b.active ? '#F4FBFF' : '#7C97AA',
      'font-size': 8.8,
      'font-weight': b.active ? 700 : 500,
      'font-family': 'JetBrains Mono, monospace',
      style: 'cursor:pointer;'
    }, b.label);
    label.addEventListener('click', () => onSelect?.(mode, b.key));
    svg.appendChild(label);

    if (b.active) {
      activeTipInfo = { cx, y: Math.max(4, barTop - 19), text: b.tip, crit: b.crit };
    }
  });

  // Floating pill tooltip on the active bar (signature Fjora "Dec • 420 t")
  if (activeTipInfo) {
    const tw = Math.max(76, activeTipInfo.text.length * 5.8 + 16);
    const tx = Math.max(padL, Math.min(w - padR - tw, activeTipInfo.cx - tw / 2));
    svg.appendChild(
      el('rect', {
        x: tx,
        y: activeTipInfo.y,
        width: tw,
        height: 17,
        rx: 8.5,
        fill: activeTipInfo.crit ? '#FF8B80' : '#9BEEFF',
        style: 'filter:drop-shadow(0 4px 10px rgba(0,0,0,0.45));'
      })
    );
    svg.appendChild(
      el('text', {
        x: tx + tw / 2,
        y: activeTipInfo.y + 11.5,
        'text-anchor': 'middle',
        fill: '#031521',
        'font-size': 8.8,
        'font-weight': 800,
        'font-family': 'JetBrains Mono, monospace'
      }, activeTipInfo.text)
    );
  }

  container.innerHTML = '';
  container.appendChild(svg);
}


/**
 * 3. Sparkline Area Mini-Chart for 2×2 Study Overview KPI tiles
 */
export function renderMiniSparkline(container, values, color = '#6BE0FF') {
  const w = 110;
  const h = 30;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * w;
    const y = h - 3 - ((v - min) / span) * (h - 7);
    return [x, y];
  });
  const lineD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const areaD = `${lineD} L${w},${h} L0,${h} Z`;
  const id = `sp-${Math.random().toString(36).slice(2, 7)}`;

  const svg = el('svg', { viewBox: `0 0 ${w} ${h}`, width: '100%', height: 28, preserveAspectRatio: 'none' });
  const defs = el('defs');
  const g = el('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 });
  g.appendChild(el('stop', { offset: '0%', 'stop-color': color, 'stop-opacity': 0.34 }));
  g.appendChild(el('stop', { offset: '100%', 'stop-color': color, 'stop-opacity': 0.02 }));
  defs.appendChild(g);
  svg.appendChild(defs);
  svg.appendChild(el('path', { d: areaD, fill: `url(#${id})` }));
  svg.appendChild(el('path', { d: lineD, fill: 'none', stroke: color, 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
  container.innerHTML = '';
  container.appendChild(svg);
}


/**
 * 4. Semi-Circular Confidence Gauge (Fjora "Survival rate 96%" twin)
 */
export function renderConfidenceSemiGauge(container, L = 2) {
  const pct = twoSidedConfidencePct(L);
  const r = 34;
  const cx = 44;
  const cy = 44;
  const semi = Math.PI * r;
  const valLen = (Math.min(100, pct) / 100) * semi;
  const svg = el('svg', { viewBox: '0 0 88 50', width: '100%', height: 48 });

  // Subtle radial tick notches inside semi-circular gauge
  for (let i = 0; i <= 10; i++) {
    const ang = Math.PI + (i / 10) * Math.PI;
    const x1 = cx + (r - 8) * Math.cos(ang);
    const y1 = cy + (r - 8) * Math.sin(ang);
    const x2 = cx + (r - 5) * Math.cos(ang);
    const y2 = cy + (r - 5) * Math.sin(ang);
    svg.appendChild(
      el('line', {
        x1: x1.toFixed(1),
        y1: y1.toFixed(1),
        x2: x2.toFixed(1),
        y2: y2.toFixed(1),
        stroke: 'rgba(140,224,250,0.22)',
        'stroke-width': i % 5 === 0 ? 1.4 : 0.9
      })
    );
  }
  svg.appendChild(
    el('path', {
      d: `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`,
      fill: 'none',
      stroke: 'rgba(255,255,255,0.09)',
      'stroke-width': 7,
      'stroke-linecap': 'round'
    })
  );
  svg.appendChild(
    el('path', {
      d: `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`,
      fill: 'none',
      stroke: L >= 3 ? '#5EEAD4' : '#6BE0FF',
      'stroke-width': 7,
      'stroke-linecap': 'round',
      'stroke-dasharray': `${valLen} ${semi}`,
      style: 'filter:drop-shadow(0 0 6px rgba(107,224,255,0.45)); transition: stroke-dasharray 0.45s cubic-bezier(0.22,1,0.36,1);'
    })
  );
  svg.appendChild(
    el('text', {
      x: cx,
      y: cy - 6,
      'text-anchor': 'middle',
      fill: '#F4FBFF',
      'font-size': 13.5,
      'font-weight': 800,
      'font-family': 'Inter, sans-serif'
    }, `${pct.toFixed(pct >= 99 ? 1 : 0)}%`)
  );
  svg.appendChild(
    el('text', {
      x: cx,
      y: cy + 5,
      'text-anchor': 'middle',
      fill: '#93B0C2',
      'font-size': 7.5,
      'font-weight': 700,
      'font-family': 'JetBrains Mono, monospace'
    }, `L = ${L.toFixed(1)}`)
  );

  container.innerHTML = '';
  container.appendChild(svg);
}


/**
 * 5. Full Stage 1 Internal X-Bar Control Chart (61 months, Apr 2021 – Apr 2026)
 */
export function renderFullStage1Chart(container, L = 2, onHoverPoint = () => {}) {
  const data = IDR_MONTHLY_SERIES;
  const lim = computeControlLimits(data.map((d) => d.idr), L);
  const w = Math.max(540, Math.round(container.clientWidth - 20 || 860));
  const h = 320;
  const padL = 62;
  const padR = 54;
  const padT = 26;
  const padB = 34;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const yMin = Math.min(18000, lim.lcl - 400);
  const yMax = Math.max(24500, lim.ucl + 450);
  const xMap = (i) => padL + (i / (data.length - 1)) * plotW;
  const yMap = (v) => padT + plotH - ((v - yMin) / (yMax - yMin)) * plotH;

  const svg = el('svg', { viewBox: `0 0 ${w} ${h}`, width: '100%', height: h });

  // Shaded In-Control Band (LCL–UCL)
  svg.appendChild(
    el('rect', {
      x: padL,
      y: yMap(lim.ucl),
      width: plotW,
      height: Math.max(2, yMap(lim.lcl) - yMap(lim.ucl)),
      fill: 'rgba(107, 224, 255, 0.06)'
    })
  );

  // Horizontal grid + Y ticks
  for (let v = 18000; v <= 25000; v += 1000) {
    if (v < yMin || v > yMax) continue;
    const yy = yMap(v);
    svg.appendChild(el('line', { x1: padL, x2: padL + plotW, y1: yy, y2: yy, stroke: 'rgba(255,255,255,0.055)' }));
    svg.appendChild(
      el('text', { x: padL - 8, y: yy + 3.5, 'text-anchor': 'end', fill: '#7C97AA', 'font-size': 10, 'font-family': 'JetBrains Mono, monospace' }, `Rp ${(v / 1000).toFixed(0)}k`)
    );
  }

  // UCL, CL, LCL lines
  const lines = [
    { val: lim.ucl, label: `UCL ${Math.round(lim.ucl).toLocaleString()}`, color: L >= 3 ? '#5EEAD4' : '#FF7466', dash: '6 4' },
    { val: lim.cl, label: `CL  ${Math.round(lim.cl).toLocaleString()}`, color: '#9BEEFF', dash: '4 4' },
    { val: lim.lcl, label: `LCL ${Math.round(lim.lcl).toLocaleString()}`, color: '#5EEAD4', dash: '6 4' }
  ];
  lines.forEach((ln) => {
    const yy = yMap(ln.val);
    svg.appendChild(el('line', { x1: padL, x2: padL + plotW, y1: yy, y2: yy, stroke: ln.color, 'stroke-width': 1.4, 'stroke-dasharray': ln.dash, opacity: 0.9 }));
    svg.appendChild(
      el('text', { x: padL + plotW + 6, y: yy + 3.5, fill: ln.color, 'font-size': 9.2, 'font-weight': 700, 'font-family': 'JetBrains Mono, monospace' }, ln.label.split(' ')[1])
    );
    svg.appendChild(
      el('text', { x: padL + 6, y: yy - 5, fill: ln.color, 'font-size': 9, 'font-weight': 700, 'font-family': 'JetBrains Mono, monospace' }, ln.label.split(' ')[0])
    );
  });

  // Main series path
  const dPath = data.map((d, i) => `${i === 0 ? 'M' : 'L'}${xMap(i).toFixed(1)},${yMap(d.idr).toFixed(1)}`).join(' ');
  svg.appendChild(el('path', { d: dPath, fill: 'none', stroke: '#6BE0FF', 'stroke-width': 2.2, 'stroke-linejoin': 'round' }));

  // X-axis labels every 6 months
  data.forEach((d, i) => {
    if (i % 6 === 0 || i === data.length - 1) {
      svg.appendChild(
        el('text', {
          x: xMap(i),
          y: h - 10,
          'text-anchor': i === data.length - 1 ? 'end' : 'middle',
          fill: '#89A4B7',
          'font-size': 9.2,
          'font-family': 'JetBrains Mono, monospace'
        }, d.label)
      );
    }
  });

  // Key annotations (Aug 2022 trough & Apr 2026 breach)
  const aug22 = data.find((d) => d.date === '2022-08-31');
  if (aug22) {
    const ax = xMap(aug22.idx);
    const ay = yMap(aug22.idr);
    svg.appendChild(el('line', { x1: ax, x2: ax, y1: ay + 6, y2: ay + 24, stroke: '#5EEAD4', 'stroke-width': 1 }));
    svg.appendChild(
      el('text', { x: ax, y: ay + 34, 'text-anchor': 'middle', fill: '#5EEAD4', 'font-size': 9.2, 'font-weight': 700 }, 'Aug 2022 Peak Strength')
    );
  }
  const apr26 = data[data.length - 1];
  {
    const ax = xMap(apr26.idx);
    const ay = yMap(apr26.idr);
    const breached = apr26.idr > lim.ucl;
    svg.appendChild(
      el('text', {
        x: ax - 10,
        y: ay - 12,
        'text-anchor': 'end',
        fill: breached ? '#FF9F94' : '#5EEAD4',
        'font-size': 9.5,
        'font-weight': 800
      }, breached ? 'Apr 2026: Rp 23,757 (> UCL)' : 'Apr 2026: Masked at L = ' + L.toFixed(1))
    );
  }

  // Interactive data points
  data.forEach((d, i) => {
    const px = xMap(i);
    const py = yMap(d.idr);
    const breached = d.idr > lim.ucl;
    const isPeak = d.date === '2022-08-31';
    const dot = el('circle', {
      cx: px,
      cy: py,
      r: breached || isPeak ? 5.2 : d.exact ? 3.8 : 2.6,
      fill: breached ? '#FF7466' : isPeak ? '#5EEAD4' : d.exact ? '#FFFFFF' : '#6BE0FF',
      stroke: '#04121D',
      'stroke-width': 1.2,
      style: 'cursor:pointer;'
    });
    dot.addEventListener('mouseenter', (ev) => onHoverPoint(d, lim, ev.clientX, ev.clientY));
    dot.addEventListener('mouseleave', () => onHoverPoint(null, lim, 0, 0));
    svg.appendChild(dot);
  });

  container.innerHTML = '';
  container.appendChild(svg);
  return lim;
}

/**
 * 6. Full Stage 2 Cross-Country 155-Currency Standardized X-Bar Chart (Gambar 2 / Figs. 3–6)
 */
export function renderFullStage2Chart(container, year = 2026, L = 2, selectedCode = 'IDR', onHover = () => {}, onSelect = () => {}) {
  const list = CURRENCIES_FIG2_ORDER;
  const w = Math.max(600, Math.round(container.clientWidth - 20 || 900));
  const h = 300;
  const padL = 46;
  const padR = 52;
  const padT = 24;
  const padB = 34;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const yMin = -2.6;
  const yMax = Math.max(4.15, L + 0.55);
  const xMap = (i) => padL + (i / (list.length - 1)) * plotW;
  const yMap = (v) => padT + plotH - ((v - yMin) / (yMax - yMin)) * plotH;

  const svg = el('svg', { viewBox: `0 0 ${w} ${h}`, width: '100%', height: h });

  // Normal control band
  svg.appendChild(
    el('rect', {
      x: padL,
      y: yMap(L),
      width: plotW,
      height: Math.max(2, yMap(-L) - yMap(L)),
      fill: 'rgba(107, 224, 255, 0.055)'
    })
  );

  for (let z = -2; z <= 4; z += 1) {
    const yy = yMap(z);
    svg.appendChild(el('line', { x1: padL, x2: padL + plotW, y1: yy, y2: yy, stroke: 'rgba(255,255,255,0.05)' }));
    svg.appendChild(
      el('text', { x: padL - 8, y: yy + 3.5, 'text-anchor': 'end', fill: '#7C97AA', 'font-size': 9.5, 'font-family': 'JetBrains Mono, monospace' }, fmtZ(z, 0))
    );
  }

  // UCL / CL / LCL lines
  [
    { val: L, label: `UCL +${L.toFixed(1)}`, color: '#FF7466', dash: '6 4' },
    { val: 0, label: 'CL 0.0', color: '#9BEEFF', dash: '3 4' },
    { val: -L, label: `LCL −${L.toFixed(1)}`, color: '#5EEAD4', dash: '6 4' }
  ].forEach((ln) => {
    const yy = yMap(ln.val);
    svg.appendChild(el('line', { x1: padL, x2: padL + plotW, y1: yy, y2: yy, stroke: ln.color, 'stroke-width': 1.3, 'stroke-dasharray': ln.dash }));
    svg.appendChild(
      el('text', { x: padL + plotW + 6, y: yy + 3.5, fill: ln.color, 'font-size': 9, 'font-weight': 700, 'font-family': 'JetBrains Mono, monospace' }, ln.label)
    );
  });

  // Connecting polyline across all 155 currencies (echoes Gambar 2)
  const pathD = list
    .map((c, i) => {
      const z = c.yearly[year] ?? c.z2026;
      return `${i === 0 ? 'M' : 'L'}${xMap(i).toFixed(1)},${yMap(z).toFixed(1)}`;
    })
    .join(' ');
  svg.appendChild(el('path', { d: pathD, fill: 'none', stroke: 'rgba(107, 224, 255, 0.5)', 'stroke-width': 1.25 }));

  // Sample x-axis labels so text never overlaps
  list.forEach((c, i) => {
    if (c.isIDR || i % 15 === 0) {
      svg.appendChild(
        el('text', {
          x: xMap(i),
          y: h - 10,
          'text-anchor': 'middle',
          fill: c.isIDR ? '#FF9F94' : '#7C97AA',
          'font-size': c.isIDR ? 9.5 : 8.2,
          'font-weight': c.isIDR ? 800 : 500,
          'font-family': 'JetBrains Mono, monospace'
        }, c.code)
      );
    }
  });

  // Dots for all 155 currencies
  list.forEach((c, i) => {
    const z = c.yearly[year] ?? c.z2026;
    const cls = classifyZ(z, L);
    const isSel = c.code === selectedCode;
    const px = xMap(i);
    const py = yMap(z);

    const dot = el('circle', {
      cx: px,
      cy: py,
      r: c.isIDR ? 5.8 : isSel ? 5.2 : c.isTop10 ? 3.8 : 2.3,
      fill: c.isIDR ? '#FF5D52' : isSel ? '#FFFFFF' : cls.color,
      stroke: c.isIDR || isSel ? '#FFFFFF' : 'rgba(3,14,23,0.65)',
      'stroke-width': c.isIDR || isSel ? 1.6 : 0.7,
      opacity: c.isIDR || isSel || c.isTop10 ? 1 : 0.72,
      style: 'cursor:pointer;'
    });
    dot.addEventListener('mouseenter', (ev) => onHover(c, z, ev.clientX, ev.clientY));
    dot.addEventListener('mouseleave', () => onHover(null, 0, 0, 0));
    dot.addEventListener('click', () => onSelect(c.code));
    svg.appendChild(dot);

    if (c.isIDR) {
      svg.appendChild(
        el('text', {
          x: px,
          y: py - 10,
          'text-anchor': 'middle',
          fill: z > L ? '#FFB3AA' : '#9BEEFF',
          'font-size': 9.8,
          'font-weight': 800,
          'font-family': 'JetBrains Mono, monospace'
        }, `IDR ${fmtZ(z, 2)}`)
      );
    }
  });

  container.innerHTML = '';
  container.appendChild(svg);
}

/**
 * 7. Mini X̄ Control Chart Header for Currency Detail Popover (Fjora photo-banner equivalent)
 */
export function renderPopoverMiniChart(container, currency, activeYear = 2026, L = 2) {
  const years = [2022, 2023, 2024, 2025, 2026];
  const values = years.map((yr) => currency.yearly[yr] ?? currency.z2026);
  const w = 274;
  const h = 92;
  const padL = 16;
  const padR = 16;
  const padT = 34;
  const padB = 18;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const yMin = Math.min(-1.5, ...values) - 0.35;
  const yMax = Math.max(L + 0.5, ...values) + 0.35;
  const xMap = (i) => padL + (i / (years.length - 1)) * plotW;
  const yMap = (v) => padT + plotH - ((v - yMin) / (yMax - yMin)) * plotH;

  const svg = el('svg', { viewBox: `0 0 ${w} ${h}`, width: '100%', height: '100%', preserveAspectRatio: 'none' });
  const defs = el('defs');
  const grad = el('linearGradient', { id: 'popAreaGrad', x1: 0, y1: 0, x2: 0, y2: 1 });
  const curZ = currency.yearly[activeYear] ?? currency.z2026;
  const strokeColor = curZ > L ? '#FF7466' : '#6BE0FF';
  grad.appendChild(el('stop', { offset: '0%', 'stop-color': strokeColor, 'stop-opacity': 0.36 }));
  grad.appendChild(el('stop', { offset: '100%', 'stop-color': strokeColor, 'stop-opacity': 0.02 }));
  defs.appendChild(grad);
  svg.appendChild(defs);

  // Subtle horizontal UCL + CL reference lines
  const uclY = yMap(L);
  svg.appendChild(el('line', { x1: padL, x2: w - padR, y1: uclY, y2: uclY, stroke: L >= 3 ? 'rgba(94,234,212,0.58)' : 'rgba(255,116,102,0.62)', 'stroke-width': 1, 'stroke-dasharray': '4 3' }));
  const clY = yMap(0);
  svg.appendChild(el('line', { x1: padL, x2: w - padR, y1: clY, y2: clY, stroke: 'rgba(155,238,255,0.22)', 'stroke-width': 0.9 }));

  const pts = values.map((v, i) => [xMap(i), yMap(v)]);
  const lineD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const areaD = `${lineD} L${xMap(years.length - 1).toFixed(1)},${h - padB} L${xMap(0).toFixed(1)},${h - padB} Z`;

  svg.appendChild(el('path', { d: areaD, fill: 'url(#popAreaGrad)' }));
  svg.appendChild(el('path', { d: lineD, fill: 'none', stroke: strokeColor, 'stroke-width': 2.1, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));

  years.forEach((yr, i) => {
    const [px, py] = pts[i];
    const isAct = yr === activeYear;
    if (isAct || i === years.length - 1) {
      svg.appendChild(el('circle', { cx: px, cy: py, r: isAct ? 4.2 : 2.6, fill: values[i] > L ? '#FF7466' : '#9BEEFF', stroke: '#04131E', 'stroke-width': 1.2 }));
    }
    svg.appendChild(el('text', { x: px, y: h - 5, 'text-anchor': 'middle', fill: isAct ? '#E6F9FF' : '#6E8BA0', 'font-size': 7.8, 'font-weight': isAct ? 700 : 500, 'font-family': 'JetBrains Mono, monospace' }, String(yr).slice(2)));
  });

  container.innerHTML = '';
  container.appendChild(svg);
}
