// QuizMaster — small SVG charts for the profile (no libraries).
// One series per chart, drawn in the accent colour; values appear when a mark is tapped.

import { esc } from './dom.js';

/**
 * Column chart. data: [{ label, value, tip }]. Labels only on the first, last and highest column.
 */
export function columns(data, { height = 140, unit = '' } = {}) {
  const W = 320;
  const H = height;
  const top = 18;
  const base = H - 22;
  const max = Math.max(1, ...data.map((d) => d.value));
  const slot = W / data.length;
  const bw = Math.max(6, slot - 6);
  const peak = data.reduce((b, d, i) => (d.value > data[b].value ? i : b), 0);
  const bars = data.map((d, i) => {
    const h = d.value ? Math.max(4, ((base - top) * d.value) / max) : 0;
    const x = i * slot + (slot - bw) / 2;
    const y = base - h;
    const r = Math.min(4, bw / 2, h);
    // Rounded top corners only; the bottom sits on the baseline.
    const path = h ? `M${x} ${base}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + bw - r}Q${x + bw} ${y} ${x + bw} ${y + r}V${base}Z` : '';
    const showLabel = d.value && i === peak;
    return `<g class="mark" data-action="tip" data-tip="${esc(d.tip)}">
      <rect x="${i * slot}" y="${top - 10}" width="${slot}" height="${base - top + 10}" fill="transparent"/>
      ${path ? `<path d="${path}" class="col-bar"/>` : `<rect x="${x}" y="${base - 2}" width="${bw}" height="2" rx="1" class="col-empty"/>`}
      ${showLabel ? `<text x="${x + bw / 2}" y="${y - 5}" text-anchor="middle" class="ch-val">${esc(String(d.value))}${esc(unit)}</text>` : ''}
    </g>`;
  }).join('');
  const ticks = data.map((d, i) => (i === 0 || i === data.length - 1 || i === Math.floor(data.length / 2)
    ? `<text x="${i * slot + slot / 2}" y="${H - 6}" text-anchor="middle" class="ch-axis">${esc(d.label)}</text>` : '')).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img">
    <line x1="0" x2="${W}" y1="${base}" y2="${base}" class="ch-base"/>${bars}${ticks}</svg>`;
}

/** Line chart with dots. data: [{ value, tip }]. The last point is labelled. */
export function line(data, { height = 130 } = {}) {
  const W = 320;
  const H = height;
  const pad = 14;
  const top = 20;
  const base = H - 14;
  const max = Math.max(1, ...data.map((d) => d.value));
  const step = data.length > 1 ? (W - pad * 2) / (data.length - 1) : 0;
  const pts = data.map((d, i) => [pad + i * step, base - ((base - top) * d.value) / max]);
  const path = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const area = `${path} L${pts[pts.length - 1][0].toFixed(1)} ${base} L${pts[0][0].toFixed(1)} ${base} Z`;
  const last = pts[pts.length - 1];
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img">
    <line x1="0" x2="${W}" y1="${base}" y2="${base}" class="ch-base"/>
    <path d="${area}" class="ln-area"/>
    <path d="${path}" class="ln"/>
    ${pts.map(([x, y], i) => `<g class="mark" data-action="tip" data-tip="${esc(data[i].tip)}"><circle cx="${x}" cy="${y}" r="12" fill="transparent"/><circle cx="${x}" cy="${y}" r="${i === pts.length - 1 ? 4.5 : 3}" class="ln-dot"/></g>`).join('')}
    <text x="${Math.min(W - 4, last[0])}" y="${last[1] - 9}" text-anchor="end" class="ch-val">${esc(String(data[data.length - 1].value))}</text>
  </svg>`;
}
