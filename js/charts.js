/**
 * Lightweight editorial SVG charts for Rupiah. Observatory.
 * Uses CSS variables directly so light/dark mode updates instantly with zero redraw lag.
 * Violations (> UCL) use both color (--ucl) AND diamond shape/text label.
 */

const NS = 'http://www.w3.org/2000/svg';

function el(tag, attrs = {}, text = null) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
  if (text !== null) n.textContent = text;
  return n;
}

function fmtNum(v, lang, dec = 2) {
  return Number(v).toLocaleString(lang === 'id' ? 'id-ID' : 'en-US', {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec
  });
}

function fmtZ(v, lang, dec = 2) {
  return `${v > 0 ? '+' : ''}${fmtNum(v, lang, dec)}`;
}

/* ---------- 1. Stage 1 Monthly IDR/SDR Control Chart ---------- */
export function renderStage1Chart(container, data, L, lang, onHover) {
  const series = data.series;
  const lim = data.limits[String(L)] || data.limits['2'];
  const w = 960;
  const h = 320;
  const padL = 70;
  const padR = 72;
  const padT = 26;
  const padB = 38;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const yMin = Math.min(18200, lim.lcl - 350);
  const yMax = Math.max(24200, lim.ucl + 450);
  const xMap = (i) => padL + (i / (series.length - 1)) * plotW;
  const yMap = (v) => padT + plotH - ((v - yMin) / (yMax - yMin)) * plotH;

  const svg = el('svg', { viewBox: `0 0 ${w} ${h}`, xmlns: NS, role: 'presentation' });

  // Horizontal grid
  for (let v = 18000; v <= 25000; v += 1000) {
    if (v < yMin || v > yMax) continue;
    const yy = yMap(v);
    svg.appendChild(el('line', { x1: padL, x2: padL + plotW, y1: yy, y2: yy, stroke: 'var(--border)', 'stroke-width': 1 }));
    svg.appendChild(el('text', { x: padL - 8, y: yy + 4, 'text-anchor': 'end', fill: 'var(--muted)', 'font-size': 11 }, `${v / 1000}k`));
  }

  // CL / UCL / LCL dashed thin lines
  const refs = [
    { val: lim.ucl, label: `UCL ${fmtNum(lim.ucl, lang, 0)}`, color: 'var(--ucl)' },
    { val: lim.cl, label: `CL ${fmtNum(lim.cl, lang, 0)}`, color: 'var(--cl)' },
    { val: lim.lcl, label: `LCL ${fmtNum(lim.lcl, lang, 0)}`, color: 'var(--lcl)' }
  ];
  for (const r of refs) {
    const yy = yMap(r.val);
    svg.appendChild(el('line', { x1: padL, x2: padL + plotW, y1: yy, y2: yy, stroke: r.color, 'stroke-width': 1.25, 'stroke-dasharray': '5 4' }));
    svg.appendChild(el('text', { x: padL + plotW + 6, y: yy + 4, fill: r.color, 'font-size': 10.5, 'font-weight': 600 }, r.label));
  }

  // Line path
  const pathD = series.map((d, i) => `${i === 0 ? 'M' : 'L'}${xMap(i).toFixed(1)},${yMap(d.idr).toFixed(1)}`).join(' ');
  svg.appendChild(el('path', { d: pathD, fill: 'none', stroke: 'var(--idr)', 'stroke-width': 1.8 }));

  // X ticks every 12 months
  series.forEach((d, i) => {
    if (i % 12 === 0 || i === series.length - 1) {
      svg.appendChild(el('text', { x: xMap(i), y: h - 12, 'text-anchor': i === series.length - 1 ? 'end' : 'middle', fill: 'var(--muted)', 'font-size': 11 }, d.date.slice(0, 7)));
    }
  });

  // Annotations
  const peak = series.find((d) => d.date === data.peakStrengthDate);
  if (peak) {
    const px = xMap(peak.i);
    const py = yMap(peak.idr);
    svg.appendChild(el('line', { x1: px, x2: px, y1: py + 6, y2: py + 22, stroke: 'var(--lcl)', 'stroke-width': 1 }));
    svg.appendChild(el('text', { x: px, y: py + 34, 'text-anchor': 'middle', fill: 'var(--lcl)', 'font-size': 10.5, 'font-weight': 600 }, lang === 'id' ? 'Terkuat (31 Agu 2022)' : 'Strongest (31 Aug 2022)'));
  }

  const last = series[series.length - 1];
  const lx = xMap(last.i);
  const ly = yMap(last.idr);
  const lastOver = last.idr > lim.ucl;
  svg.appendChild(el('text', { x: lx - 8, y: ly - 12, 'text-anchor': 'end', fill: lastOver ? 'var(--ucl)' : 'var(--lcl)', 'font-size': 11, 'font-weight': 600 }, lastOver ? (lang === 'id' ? 'Apr 2026: > UCL (23.757)' : 'Apr 2026: > UCL (23,757)') : (lang === 'id' ? `Apr 2026: di dalam L=${L}` : `Apr 2026: inside L=${L}`)));

  // Points (filled = paper exact, hollow = reconstructed, diamond = > UCL)
  series.forEach((d, i) => {
    const px = xMap(i);
    const py = yMap(d.idr);
    const over = d.idr > lim.ucl;
    let node;
    if (over) {
      node = el('polygon', {
        points: `${px},${py - 6} ${px + 6},${py} ${px},${py + 6} ${px - 6},${py}`,
        fill: 'var(--ucl)',
        stroke: 'var(--surface)',
        'stroke-width': 1.2,
        tabindex: 0,
        style: 'cursor:pointer'
      });
    } else {
      node = el('circle', {
        cx: px,
        cy: py,
        r: d.provenance === 'paper' ? 4 : 2.8,
        fill: d.provenance === 'paper' ? 'var(--idr)' : 'var(--surface)',
        stroke: 'var(--idr)',
        'stroke-width': 1.4,
        tabindex: 0,
        style: 'cursor:pointer'
      });
    }
    const show = (ev) => {
      const rect = ev.target.getBoundingClientRect();
      const x = ev.clientX ?? rect.left;
      const y = ev.clientY ?? rect.top;
      const tag = d.provenance === 'paper' ? (lang === 'id' ? 'Data paper' : 'Paper data') : (lang === 'id' ? 'Rekonstruksi' : 'Reconstructed');
      onHover(`<strong>${d.date}</strong> · ${tag}<br>IDR/SDR: <b>Rp ${fmtNum(d.idr, lang, d.provenance === 'paper' ? 2 : 0)}</b>${over ? `<br><span style="color:var(--ucl)">◆ ${lang === 'id' ? 'Melewati UCL' : 'Above UCL'}</span>` : ''}`, x, y);
    };
    node.addEventListener('mouseenter', show);
    node.addEventListener('focus', show);
    node.addEventListener('mouseleave', () => onHover(null));
    node.addEventListener('blur', () => onHover(null));
    svg.appendChild(node);
  });

  container.innerHTML = '';
  container.appendChild(svg);
}

/* ---------- 2. Stage 2 Sorted 2D Dot Plot (155 Currencies) ---------- */
export function renderStage2DotPlot(container, rows, L, lang, highlightSet, onHover) {
  const sorted = [...rows].sort((a, b) => b.z - a.z);
  const w = 960;
  const h = 320;
  const padL = 54;
  const padR = 64;
  const padT = 26;
  const padB = 36;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const yMin = -2.4;
  const yMax = Math.max(4.15, L + 0.5);
  const xMap = (i) => padL + (i / (sorted.length - 1)) * plotW;
  const yMap = (z) => padT + plotH - ((z - yMin) / (yMax - yMin)) * plotH;

  const svg = el('svg', { viewBox: `0 0 ${w} ${h}`, xmlns: NS, role: 'presentation' });

  for (let z = -2; z <= 4; z += 1) {
    const yy = yMap(z);
    svg.appendChild(el('line', { x1: padL, x2: padL + plotW, y1: yy, y2: yy, stroke: 'var(--border)', 'stroke-width': 1 }));
    svg.appendChild(el('text', { x: padL - 8, y: yy + 4, 'text-anchor': 'end', fill: 'var(--muted)', 'font-size': 11 }, `${z > 0 ? '+' : ''}${z}σ`));
  }

  // UCL / CL / LCL
  [
    { z: L, label: `UCL +${fmtNum(L, lang, 1)}`, color: 'var(--ucl)' },
    { z: 0, label: 'CL 0', color: 'var(--cl)' },
    { z: -L, label: `LCL −${fmtNum(L, lang, 1)}`, color: 'var(--lcl)' }
  ].forEach((r) => {
    const yy = yMap(r.z);
    svg.appendChild(el('line', { x1: padL, x2: padL + plotW, y1: yy, y2: yy, stroke: r.color, 'stroke-width': 1.25, 'stroke-dasharray': '5 4' }));
    svg.appendChild(el('text', { x: padL + plotW + 6, y: yy + 4, fill: r.color, 'font-size': 10.5, 'font-weight': 600 }, r.label));
  });

  // X ticks
  [1, 25, 50, 75, 100, 125, 155].forEach((rk) => {
    const xx = xMap(rk - 1);
    svg.appendChild(el('text', { x: xx, y: h - 12, 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': 10.5 }, `#${rk}`));
  });

  const hasFilter = highlightSet && highlightSet.size > 0;

  sorted.forEach((c, i) => {
    const px = xMap(i);
    const py = yMap(c.z);
    const over = c.z > L;
    const isHi = hasFilter ? highlightSet.has(c.code) : false;
    const opacity = hasFilter ? (isHi || c.isIDR ? 1 : 0.28) : 1;

    let node;
    if (c.isIDR || over) {
      const sz = c.isIDR ? 7 : 4.8;
      node = el('polygon', {
        points: `${px},${py - sz} ${px + sz},${py} ${px},${py + sz} ${px - sz},${py}`,
        fill: c.isIDR ? 'var(--idr)' : 'var(--ucl)',
        stroke: 'var(--surface)',
        'stroke-width': 1.2,
        opacity,
        tabindex: c.isIDR || c.isTop10 || isHi ? 0 : -1,
        style: 'cursor:pointer'
      });
    } else {
      node = el('circle', {
        cx: px,
        cy: py,
        r: isHi ? 4.8 : 2.9,
        fill: isHi ? 'var(--lcl)' : 'var(--peer)',
        opacity,
        style: 'cursor:pointer'
      });
    }

    const show = (ev) => {
      const rect = ev.target.getBoundingClientRect();
      const x = ev.clientX ?? rect.left;
      const y = ev.clientY ?? rect.top;
      const prov = c.provenance === 'paper' ? (lang === 'id' ? 'Data paper' : 'Paper data') : (lang === 'id' ? 'Rekonstruksi' : 'Reconstructed');
      onHover(`<strong>${c.code} · ${c.country}</strong> (#${c.rank})<br>Z = <b>${fmtZ(c.z, lang, c.provenance === 'paper' ? 5 : 2)}σ</b> · ${prov}${over ? `<br><span style="color:var(--ucl)">◆ ${lang === 'id' ? 'Melewati UCL' : 'Above UCL'}</span>` : ''}`, x, y);
    };
    node.addEventListener('mouseenter', show);
    node.addEventListener('focus', show);
    node.addEventListener('mouseleave', () => onHover(null));
    node.addEventListener('blur', () => onHover(null));
    svg.appendChild(node);

    // Direct labels for IDR + highlighted ASEAN currencies
    if (c.isIDR) {
      svg.appendChild(el('text', { x: px + 10, y: py - 10, fill: 'var(--idr)', 'font-size': 11.5, 'font-weight': 700 }, `IDR #7 (${fmtZ(c.z, lang, 2)}σ)`));
    } else if (hasFilter && isHi && c.code !== 'IDR') {
      svg.appendChild(el('text', { x: px, y: py - 9, 'text-anchor': 'middle', fill: over ? 'var(--ucl)' : 'var(--lcl)', 'font-size': 9.8, 'font-weight': 600 }, c.code));
    }
  });

  container.innerHTML = '';
  container.appendChild(svg);
}

/* ---------- 3. Z-Distribution Histogram ---------- */
export function renderZHistogram(container, rows, L, idrZ, idrPct, lang) {
  const w = 960;
  const h = 210;
  const padL = 44;
  const padR = 24;
  const padT = 28;
  const padB = 34;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const minZ = -2.2;
  const maxZ = 4.2;
  const binW = 0.4;
  const nBins = Math.round((maxZ - minZ) / binW);
  const counts = new Array(nBins).fill(0);
  rows.forEach((r) => {
    const idx = Math.max(0, Math.min(nBins - 1, Math.floor((r.z - minZ) / binW)));
    counts[idx]++;
  });
  const maxC = Math.max(...counts, 1);

  const xMap = (z) => padL + ((z - minZ) / (maxZ - minZ)) * plotW;
  const yMap = (c) => padT + plotH - (c / maxC) * plotH;

  const svg = el('svg', { viewBox: `0 0 ${w} ${h}`, xmlns: NS, role: 'presentation' });

  counts.forEach((c, i) => {
    const zStart = minZ + i * binW;
    const bx = xMap(zStart);
    const bw = xMap(zStart + binW) - bx - 2;
    const by = yMap(c);
    const over = zStart >= L;
    svg.appendChild(el('rect', {
      x: bx + 1,
      y: by,
      width: Math.max(2, bw),
      height: Math.max(0, padT + plotH - by),
      rx: 2,
      fill: over ? 'var(--ucl)' : 'var(--peer)',
      opacity: over ? 0.85 : 0.72
    }));
  });

  for (let z = -2; z <= 4; z += 1) {
    const xx = xMap(z);
    svg.appendChild(el('text', { x: xx, y: h - 10, 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': 10.5 }, `${z > 0 ? '+' : ''}${z}σ`));
  }

  // UCL line
  const ux = xMap(L);
  svg.appendChild(el('line', { x1: ux, x2: ux, y1: padT - 4, y2: padT + plotH, stroke: 'var(--ucl)', 'stroke-width': 1.3, 'stroke-dasharray': '5 4' }));
  svg.appendChild(el('text', { x: ux + 4, y: padT + 8, fill: 'var(--ucl)', 'font-size': 10.5, 'font-weight': 600 }, `UCL +${fmtNum(L, lang, 1)}`));

  // IDR percentile vertical rule
  const ix = xMap(idrZ);
  svg.appendChild(el('line', { x1: ix, x2: ix, y1: padT - 12, y2: padT + plotH, stroke: 'var(--idr)', 'stroke-width': 2 }));
  svg.appendChild(el('text', { x: ix + 4, y: padT - 2, fill: 'var(--idr)', 'font-size': 10.5, 'font-weight': 700 }, `IDR ${fmtZ(idrZ, lang, 2)}σ (P${fmtNum(idrPct, lang, 1)})`));

  svg.appendChild(el('line', { x1: padL, x2: padL + plotW, y1: padT + plotH, y2: padT + plotH, stroke: 'var(--border)', 'stroke-width': 1 }));
  container.innerHTML = '';
  container.appendChild(svg);
}

/* ---------- 4. Yearly Progression Chart (2022–2026) ---------- */
export function renderYearlyChart(container, years, L, lang) {
  const w = 960;
  const h = 220;
  const padL = 54;
  const padR = 64;
  const padT = 26;
  const padB = 34;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const yMin = -1.4;
  const yMax = Math.max(3.2, L + 0.5);
  const xMap = (i) => padL + (i / (years.length - 1)) * plotW;
  const yMap = (z) => padT + plotH - ((z - yMin) / (yMax - yMin)) * plotH;

  const svg = el('svg', { viewBox: `0 0 ${w} ${h}`, xmlns: NS, role: 'presentation' });

  [-1, 0, 1, 2, 3].forEach((z) => {
    const yy = yMap(z);
    svg.appendChild(el('line', { x1: padL, x2: padL + plotW, y1: yy, y2: yy, stroke: z === 0 ? 'var(--cl)' : 'var(--border)', 'stroke-width': 1, 'stroke-dasharray': z === 0 ? '4 4' : '' }));
    svg.appendChild(el('text', { x: padL - 8, y: yy + 4, 'text-anchor': 'end', fill: 'var(--muted)', 'font-size': 11 }, `${z > 0 ? '+' : ''}${z}σ`));
  });

  const uy = yMap(L);
  svg.appendChild(el('line', { x1: padL, x2: padL + plotW, y1: uy, y2: uy, stroke: 'var(--ucl)', 'stroke-width': 1.3, 'stroke-dasharray': '5 4' }));
  svg.appendChild(el('text', { x: padL + plotW + 6, y: uy + 4, fill: 'var(--ucl)', 'font-size': 10.5, 'font-weight': 600 }, `UCL +${fmtNum(L, lang, 1)}`));

  const dPath = years.map((y, i) => `${i === 0 ? 'M' : 'L'}${xMap(i)},${yMap(y.idrZ)}`).join(' ');
  svg.appendChild(el('path', { d: dPath, fill: 'none', stroke: 'var(--idr)', 'stroke-width': 2 }));

  years.forEach((y, i) => {
    const px = xMap(i);
    const py = yMap(y.idrZ);
    const over = y.idrZ > L;
    if (over) {
      svg.appendChild(el('polygon', { points: `${px},${py - 7} ${px + 7},${py} ${px},${py + 7} ${px - 7},${py}`, fill: 'var(--ucl)', stroke: 'var(--surface)', 'stroke-width': 1.4 }));
    } else {
      svg.appendChild(el('circle', { cx: px, cy: py, r: 5, fill: y.provenance === 'paper' ? 'var(--idr)' : 'var(--surface)', stroke: 'var(--idr)', 'stroke-width': 2 }));
    }
    svg.appendChild(el('text', { x: px, y: py - 12, 'text-anchor': 'middle', fill: over ? 'var(--ucl)' : 'var(--ink)', 'font-size': 11, 'font-weight': 600 }, `${fmtZ(y.idrZ, lang, 2)}σ`));
    svg.appendChild(el('text', { x: px, y: h - 10, 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': 11.5, 'font-weight': 600 }, String(y.year)));
  });

  container.innerHTML = '';
  container.appendChild(svg);
}

/* ---------- 5. IMF SDR Basket Horizontal Bar Chart ---------- */
export function renderSdrBasketChart(container, basket, lang) {
  const w = 720;
  const rowH = 34;
  const h = basket.length * rowH + 18;
  const padL = 138;
  const padR = 70;
  const plotW = w - padL - padR;

  const svg = el('svg', { viewBox: `0 0 ${w} ${h}`, xmlns: NS, role: 'presentation' });
  basket.forEach((b, i) => {
    const y = i * rowH + 10;
    const bw = (b.weight / 50) * plotW;
    svg.appendChild(el('text', { x: padL - 10, y: y + 16, 'text-anchor': 'end', fill: 'var(--ink)', 'font-size': 12, 'font-weight': 600 }, `${b.code} · ${lang === 'id' ? b.nameId : b.nameEn}`));
    svg.appendChild(el('rect', { x: padL, y: y + 4, width: plotW, height: 18, rx: 3, fill: 'var(--surface-subtle)' }));
    svg.appendChild(el('rect', { x: padL, y: y + 4, width: bw, height: 18, rx: 3, fill: i === 0 ? 'var(--idr)' : 'var(--lcl)' }));
    svg.appendChild(el('text', { x: padL + bw + 8, y: y + 17, fill: 'var(--ink)', 'font-size': 12, 'font-weight': 600 }, `${fmtNum(b.weight, lang, 2)}%`));
  });

  container.innerHTML = '';
  container.appendChild(svg);
}

/* ---------- Export Helpers ---------- */
export function exportSvg(svgEl, filename) {
  if (!svgEl) return;
  const clone = svgEl.cloneNode(true);
  // Inline computed CSS vars for standalone SVG portability
  const cs = getComputedStyle(document.documentElement);
  let xml = new XMLSerializer().serializeToString(clone);
  ['--bg', '--surface', '--surface-subtle', '--ink', '--muted', '--border', '--idr', '--peer', '--ucl', '--cl', '--lcl'].forEach((v) => {
    xml = xml.replaceAll(`var(${v})`, cs.getPropertyValue(v).trim() || '#666');
  });
  const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
  triggerDownload(URL.createObjectURL(blob), filename);
}

export function exportPng(svgEl, filename) {
  if (!svgEl) return;
  const clone = svgEl.cloneNode(true);
  const cs = getComputedStyle(document.documentElement);
  let xml = new XMLSerializer().serializeToString(clone);
  ['--bg', '--surface', '--surface-subtle', '--ink', '--muted', '--border', '--idr', '--peer', '--ucl', '--cl', '--lcl'].forEach((v) => {
    xml = xml.replaceAll(`var(${v})`, cs.getPropertyValue(v).trim() || '#666');
  });
  const vb = svgEl.getAttribute('viewBox').split(' ').map(Number);
  const w = vb[2] || 960;
  const h = vb[3] || 320;
  const url = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml;charset=utf-8' }));
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = w * 2;
    canvas.height = h * 2;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = cs.getPropertyValue('--surface').trim() || '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    canvas.toBlob((blob) => {
      if (blob) triggerDownload(URL.createObjectURL(blob), filename);
    });
  };
  img.src = url;
}

function triggerDownload(url, filename) {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
