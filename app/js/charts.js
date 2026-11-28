// Hand-written SVG charts. No chart library: for lines, bars and sparklines
// a few scale functions and string templates are all this site needs, and
// they keep the first load small.
//
// Accessibility contract (audit P1-6/P1-7):
// - Responsive for real: on a narrow viewport the chart is generated with a
//   narrow viewBox and larger fonts, so rendered text stays around
//   10-13 CSS px instead of shrinking with a 760-wide viewBox, and tick
//   counts drop. The data table beside every chart stays the full record.
// - Every mark carries data-point text and is keyboard-focusable
//   (tabindex="0"); the page's value panel (see indicator.js) shows the
//   focused/tapped point's text, so values do not depend on hover or on
//   SVG <title> tooltips.

export function scaleLinear([d0, d1], [r0, r1]) {
  const k = (r1 - r0) / (d1 - d0);
  return v => r0 + (v - d0) * k;
}

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// True on phone-width viewports at render time (charts are rendered in the
// browser, so the viewport is known).
export const narrowViewport = () =>
  typeof window !== 'undefined' && window.innerWidth <= 560;

// Breakpoint-aware redraw (re-audit P1): charts are generated for the width
// class in effect at render time, so rotating a phone or resizing a window
// ACROSS the 560px class boundary must re-render them in the new class —
// while resizes within a class must not redraw at all (no per-pixel work).
// watchBreakpoint(anchor, redraw) registers redraw for class changes only;
// the matchMedia query below is exactly the narrowViewport() class. The
// watcher removes itself once its anchor element has left the document
// (the router replaced the page), so stale pages never redraw. Redraws
// only swap innerHTML — they never call .focus(), and the page's value
// panel sits outside the chart holder, so the selected point's text stays.
const NARROW_MQ = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
  ? window.matchMedia('(max-width: 560px)') : null;
const breakpointWatchers = new Set();
if (NARROW_MQ) {
  const fire = () => { for (const w of [...breakpointWatchers]) w(); };
  if (NARROW_MQ.addEventListener) NARROW_MQ.addEventListener('change', fire);
  else if (NARROW_MQ.addListener) NARROW_MQ.addListener(fire);
}
export function watchBreakpoint(anchor, redraw) {
  const wrapped = () => {
    if (anchor && !document.contains(anchor)) { breakpointWatchers.delete(wrapped); return; }
    redraw();
  };
  breakpointWatchers.add(wrapped);
  return () => breakpointWatchers.delete(wrapped);
}

// Line chart over a numeric x axis (real time spacing).
// opts: { points: [{x, y, title}], w, h, yMin, yMax, yTicks, yFormat,
//         xTicks: [{x, label}], breakX, breakLabel, label,
//         series: [{points, dashed}], contextLabel, contextLabelAt: {x, y} }
// When `series` is given it replaces the single path through `points`
// (points should still list every mark to draw); a dashed series is how
// sparse context points are shown without pretending to be a monthly path.
export function lineChart(opts) {
  const { yFormat } = opts;
  const narrow = narrowViewport();
  const w = opts.w ?? (narrow ? 400 : 760), h = opts.h ?? (narrow ? 300 : 330);
  const fs = narrow ? 15 : 12; // axis font in viewBox units
  const m = { l: narrow ? 52 : 46, r: 16, t: 16, b: 36 };
  const points = opts.points;
  const xs = points.map(p => p.x), ys = points.map(p => p.y);
  const xMin = opts.xMin ?? Math.min(...xs), xMax = opts.xMax ?? Math.max(...xs);
  const yMin = opts.yMin ?? Math.min(...ys), yMax = opts.yMax ?? Math.max(...ys);
  const X = scaleLinear([xMin, xMax], [m.l, w - m.r]);
  const Y = scaleLinear([yMin, yMax], [h - m.b, m.t]);
  const yTicks = narrow && opts.yTicks.length > 4 ? opts.yTicks.filter((_, i) => i % 2 === 0 || i === opts.yTicks.length - 1) : opts.yTicks;
  const xTicks = narrow && opts.xTicks.length > 5 ? opts.xTicks.filter((_, i) => i % 2 === 0) : opts.xTicks;
  let s = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(opts.label)}">`;
  for (const t of yTicks) {
    const y = Y(t);
    s += `<line x1="${m.l}" y1="${y}" x2="${w - m.r}" y2="${y}" stroke="#e2dac4" stroke-width="1"/>`;
    s += `<text x="${m.l - 8}" y="${y + 4}" text-anchor="end" font-size="${fs}" fill="#44536a">${yFormat(t)}</text>`;
  }
  if (yMin < 0 && yMax > 0) {
    const y = Y(0);
    s += `<line x1="${m.l}" y1="${y}" x2="${w - m.r}" y2="${y}" stroke="#c9bd9c" stroke-width="1.4"/>`;
  }
  for (const t of xTicks) {
    s += `<text x="${X(t.x)}" y="${h - 12}" text-anchor="middle" font-size="${fs}" fill="#44536a">${esc(t.label)}</text>`;
  }
  if (opts.breakX != null) {
    const x = X(opts.breakX);
    s += `<line x1="${x}" y1="${m.t}" x2="${x}" y2="${h - m.b}" stroke="#bc4b26" stroke-width="1.6" stroke-dasharray="5 4"/>`;
    if (!narrow) s += `<text x="${x + 7}" y="${m.t + 12}" font-size="${fs}" fill="#bc4b26" font-weight="600">${esc(opts.breakLabel)}</text>`;
  }
  const series = opts.series ?? [{ points, dashed: false }];
  for (const ser of series) {
    if (ser.points.length < 2) continue;
    const d = ser.points.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`).join('');
    s += `<path d="${d}" fill="none" stroke="#14406b" stroke-width="2.4" stroke-linejoin="round"${ser.dashed ? ' stroke-dasharray="4 5" opacity="0.75"' : ''}/>`;
  }
  if (opts.contextLabel && opts.contextLabelAt) {
    s += `<text x="${X(opts.contextLabelAt.x).toFixed(1)}" y="${Y(opts.contextLabelAt.y).toFixed(1)}" font-size="${fs}" fill="#44536a" font-style="italic">${esc(opts.contextLabel)}</text>`;
  }
  for (const p of points) {
    s += `<circle class="chart-pt" tabindex="0" role="button" aria-label="${esc(p.title)}" data-point="${esc(p.title)}" cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="${narrow ? 5 : 4}" fill="#14406b"><title>${esc(p.title)}</title></circle>`;
  }
  const last = points[points.length - 1];
  s += `<circle cx="${X(last.x).toFixed(1)}" cy="${Y(last.y).toFixed(1)}" r="5" fill="#bc4b26" aria-hidden="true"><title>${esc(last.title)}</title></circle>`;
  return s + '</svg>';
}

// Vertical bar chart for a handful of categories (quarters, years).
// opts: { bars: [{label, value, title}], yMin, yMax, yTicks, yFormat, label,
//         valueFormat }
// yFormat formats the AXIS ticks; valueFormat formats the value printed
// above each bar and defaults to yFormat. They are separate (re-audit P2)
// because an axis may round (whole percents) while the bar labels must
// stay precise (5.47%, not 5%).
export function barChart(opts) {
  const { bars, yTicks, yFormat } = opts;
  const valueFormat = opts.valueFormat ?? yFormat;
  const narrow = narrowViewport();
  const w = opts.w ?? (narrow ? 400 : 760), h = opts.h ?? (narrow ? 300 : 320);
  const fs = narrow ? 15 : 12, fsVal = narrow ? 15 : 13.5;
  const m = { l: narrow ? 52 : 46, r: 16, t: 26, b: 36 };
  const yMin = opts.yMin ?? 0, yMax = opts.yMax ?? Math.max(...bars.map(b => b.value)) * 1.15;
  const Y = scaleLinear([yMin, yMax], [h - m.b, m.t]);
  const slot = (w - m.l - m.r) / bars.length;
  const bw = Math.min(slot * 0.58, 90);
  let s = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(opts.label)}">`;
  for (const t of yTicks) {
    const y = Y(t);
    s += `<line x1="${m.l}" y1="${y}" x2="${w - m.r}" y2="${y}" stroke="#e2dac4"/>`;
    s += `<text x="${m.l - 8}" y="${y + 4}" text-anchor="end" font-size="${fs}" fill="#44536a">${yFormat(t)}</text>`;
  }
  bars.forEach((b, i) => {
    const cx = m.l + slot * i + slot / 2;
    const y = Y(Math.max(b.value, yMin));
    const yBase = Y(Math.max(0, yMin));
    s += `<rect class="chart-pt" tabindex="0" role="button" aria-label="${esc(b.title)}" data-point="${esc(b.title)}" x="${(cx - bw / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${bw}" height="${(yBase - y).toFixed(1)}" fill="${b.color ?? '#14406b'}" rx="3"><title>${esc(b.title)}</title></rect>`;
    s += `<text x="${cx}" y="${(y - 8).toFixed(1)}" text-anchor="middle" font-size="${fsVal}" font-weight="700" fill="#0e2f50">${valueFormat(b.value)}</text>`;
    s += `<text x="${cx}" y="${h - 12}" text-anchor="middle" font-size="${fs}" fill="#44536a">${esc(b.label)}</text>`;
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
// opts.highlight: index of one bar to draw in the accent colour.
export function sparkbars(values, { w = 168, h = 40, highlight = -1 } = {}) {
  const min = Math.min(0, ...values), max = Math.max(...values);
  const Y = scaleLinear([min, max], [h - 3, 3]);
  const slot = w / values.length, bw = slot * 0.55;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">`;
  values.forEach((v, i) => {
    const x = slot * i + (slot - bw) / 2, y = Y(Math.max(v, min)), base = Y(Math.max(0, min));
    s += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(base - y, 1).toFixed(1)}" fill="${i === highlight ? '#bc4b26' : '#14406b'}" rx="1.5"/>`;
  });
  return s + '</svg>';
}

// Wire a value panel to the focusable marks of a chart container: tapping,
// clicking or keyboard-focusing a mark writes its data-point text into the
// panel. Used by every chart page (audit P1-7).
export function wireValuePanel(panel, container) {
  if (!panel || !container) return;
  const show = el => { if (el?.dataset?.point) panel.textContent = el.dataset.point; };
  container.addEventListener('click', e => show(e.target.closest?.('[data-point]')));
  container.addEventListener('focusin', e => show(e.target.closest?.('[data-point]')));
}
