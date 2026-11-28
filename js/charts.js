// Hand-written SVG charts. No chart library: for lines, bars and sparklines
// a few scale functions and string templates are all this site needs, and
// they keep the first load small. Every chart is an inline <svg> string with
// a <title> on each mark, so values stay readable without a network or a
// script-heavy tooltip layer.

export function scaleLinear([d0, d1], [r0, r1]) {
  const k = (r1 - r0) / (d1 - d0);
  return v => r0 + (v - d0) * k;
}

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// Line chart over a numeric x axis (real time spacing).
// opts: { points: [{x, y, title}], w, h, yMin, yMax, yTicks, yFormat,
//         xTicks: [{x, label}], breakX, breakLabel, label }
export function lineChart(opts) {
  const { points, yTicks, yFormat, xTicks } = opts;
  const w = opts.w ?? 760, h = opts.h ?? 330;
  const m = { l: 46, r: 16, t: 16, b: 36 };
  const xs = points.map(p => p.x), ys = points.map(p => p.y);
  const xMin = opts.xMin ?? Math.min(...xs), xMax = opts.xMax ?? Math.max(...xs);
  const yMin = opts.yMin ?? Math.min(...ys), yMax = opts.yMax ?? Math.max(...ys);
  const X = scaleLinear([xMin, xMax], [m.l, w - m.r]);
  const Y = scaleLinear([yMin, yMax], [h - m.b, m.t]);
  let s = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(opts.label)}">`;
  for (const t of yTicks) {
    const y = Y(t);
    s += `<line x1="${m.l}" y1="${y}" x2="${w - m.r}" y2="${y}" stroke="#e2dac4" stroke-width="1"/>`;
    s += `<text x="${m.l - 8}" y="${y + 4}" text-anchor="end" font-size="12" fill="#5d6b7a">${yFormat(t)}</text>`;
  }
  if (yMin < 0 && yMax > 0) {
    const y = Y(0);
    s += `<line x1="${m.l}" y1="${y}" x2="${w - m.r}" y2="${y}" stroke="#c9bd9c" stroke-width="1.4"/>`;
  }
  for (const t of xTicks) {
    s += `<text x="${X(t.x)}" y="${h - 12}" text-anchor="middle" font-size="12" fill="#5d6b7a">${esc(t.label)}</text>`;
  }
  if (opts.breakX != null) {
    const x = X(opts.breakX);
    s += `<line x1="${x}" y1="${m.t}" x2="${x}" y2="${h - m.b}" stroke="#bc4b26" stroke-width="1.6" stroke-dasharray="5 4"/>`;
    s += `<text x="${x + 7}" y="${m.t + 12}" font-size="12" fill="#bc4b26" font-weight="600">${esc(opts.breakLabel)}</text>`;
  }
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`).join('');
  s += `<path d="${d}" fill="none" stroke="#14406b" stroke-width="2.4" stroke-linejoin="round"/>`;
  for (const p of points) {
    s += `<circle cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="3" fill="#14406b"><title>${esc(p.title)}</title></circle>`;
  }
  const last = points[points.length - 1];
  s += `<circle cx="${X(last.x).toFixed(1)}" cy="${Y(last.y).toFixed(1)}" r="5" fill="#bc4b26"><title>${esc(last.title)}</title></circle>`;
  return s + '</svg>';
}

// Vertical bar chart for a handful of categories (quarters, years).
// opts: { bars: [{label, value, title}], yMin, yMax, yTicks, yFormat, label }
export function barChart(opts) {
  const { bars, yTicks, yFormat } = opts;
  const w = opts.w ?? 760, h = opts.h ?? 320;
  const m = { l: 46, r: 16, t: 26, b: 36 };
  const yMin = opts.yMin ?? 0, yMax = opts.yMax ?? Math.max(...bars.map(b => b.value)) * 1.15;
  const Y = scaleLinear([yMin, yMax], [h - m.b, m.t]);
  const slot = (w - m.l - m.r) / bars.length;
  const bw = Math.min(slot * 0.58, 90);
  let s = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(opts.label)}">`;
  for (const t of yTicks) {
    const y = Y(t);
    s += `<line x1="${m.l}" y1="${y}" x2="${w - m.r}" y2="${y}" stroke="#e2dac4"/>`;
    s += `<text x="${m.l - 8}" y="${y + 4}" text-anchor="end" font-size="12" fill="#5d6b7a">${yFormat(t)}</text>`;
  }
  bars.forEach((b, i) => {
    const cx = m.l + slot * i + slot / 2;
    const y = Y(Math.max(b.value, yMin));
    const yBase = Y(Math.max(0, yMin));
    s += `<rect x="${(cx - bw / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${bw}" height="${(yBase - y).toFixed(1)}" fill="${b.color ?? '#14406b'}" rx="3"><title>${esc(b.title)}</title></rect>`;
    s += `<text x="${cx}" y="${(y - 8).toFixed(1)}" text-anchor="middle" font-size="13.5" font-weight="700" fill="#0e2f50">${yFormat(b.value)}</text>`;
    s += `<text x="${cx}" y="${h - 12}" text-anchor="middle" font-size="12.5" fill="#5d6b7a">${esc(b.label)}</text>`;
  });
  return s + '</svg>';
}

// Tiny trend line for the KPI cards on the home page.
export function sparkline(values, { w = 168, h = 40, stroke = '#14406b' } = {}) {
  const min = Math.min(...values), max = Math.max(...values);
  const X = scaleLinear([0, values.length - 1], [3, w - 3]);
  const Y = scaleLinear([min, max], [h - 5, 5]);
  const d = values.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join('');
  const last = values[values.length - 1];
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><path d="${d}" fill="none" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/><circle cx="${X(values.length - 1)}" cy="${Y(last)}" r="3.2" fill="#bc4b26"/></svg>`;
}

// Mini bars for the KPI cards when a series is categorical (quarters, years).
export function sparkbars(values, { w = 168, h = 40 } = {}) {
  const min = Math.min(0, ...values), max = Math.max(...values);
  const Y = scaleLinear([min, max], [h - 3, 3]);
  const slot = w / values.length, bw = slot * 0.55;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">`;
  values.forEach((v, i) => {
    const x = slot * i + (slot - bw) / 2, y = Y(Math.max(v, min)), base = Y(Math.max(0, min));
    s += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(base - y, 1).toFixed(1)}" fill="#14406b" rx="1.5"/>`;
  });
  return s + '</svg>';
}
