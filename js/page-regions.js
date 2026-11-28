// Regions — the province explorer. Exactly two indicator/period
// combinations are offered, because those are the two for which complete
// 38-of-38-province data was verified from BPS: the poverty rate for
// March 2026 and GRDP per capita for 2025. The selector can only offer
// combinations that exist; a province with no data would be drawn in the
// "no data" hatch-grey and listed as no data — never as zero. (Both
// current datasets are complete, so that case does not arise today.)
import { PROVINCES } from '../data/provinces.js';
import { PROVINCE_PATHS, MAP_VIEWBOX } from '../data/provinces-geo.js';
import { fmtNum } from './format.js';
import { downloadCsv } from './csv.js';

const DATASETS = {
  poverty: {
    label: 'Poverty rate by province — March 2026 (%)',
    get: p => p.povertyPercent,
    format: v => fmtNum(v) + '%',
    describe: (p, v) => `${p.nameEn} — poverty rate ${fmtNum(v)}% (March 2026)`,
    note: 'Share of the provincial population below the BPS poverty line, March 2026. All 38 provinces, from Table 8 of the BPS provincial poverty profile release of 5 August 2026.',
    csvName: 'nusaangka-poverty-by-province-2026-03.csv',
    csvHead: ['bps_code', 'province', 'poverty_percent', 'period'],
    csvRow: p => [p.code, p.nameEn, p.povertyPercent, '2026-03'],
  },
  grdp: {
    label: 'GRDP per capita by province — 2025 (million Rp, current prices)',
    get: p => p.grdpMillionIdr,
    format: v => 'Rp' + fmtNum(v, 1) + 'm',
    describe: (p, v) => `${p.nameEn} — GRDP per capita Rp${fmtNum(v, 1)} million (2025, current prices, very preliminary)`,
    note: 'Gross Regional Domestic Product per person at current prices (ADHB) — a level, not a growth rate. The 2025 column of the source publication is marked ** "very preliminary figures". All 38 provinces.',
    csvName: 'nusaangka-grdp-per-capita-by-province-2025.csv',
    csvHead: ['bps_code', 'province', 'grdp_per_capita_million_idr_current_prices', 'period', 'status'],
    csvRow: p => [p.code, p.nameEn, p.grdpMillionIdr, '2025', 'very preliminary'],
  },
};
let current = 'poverty';

// Five-step colour ramp, light to deep navy; the square-root stretch keeps
// the many low-value provinces distinguishable when one or two values
// (Central Papua poverty; Jakarta GRDP) sit far above the rest.
const RAMP = ['#dbe7f3', '#a9c4de', '#6f97bd', '#3d6891', '#14406b'];
function fillFor(v, min, max) {
  if (v == null) return '#cccccc';
  const t = Math.sqrt((v - min) / (max - min || 1));
  return RAMP[Math.min(RAMP.length - 1, Math.floor(t * RAMP.length))];
}

function mapSvg(ds) {
  const values = PROVINCES.list.map(ds.get).filter(v => v != null);
  const min = Math.min(...values), max = Math.max(...values);
  const paths = PROVINCES.list.map(p => {
    const v = ds.get(p);
    return `<path d="${PROVINCE_PATHS[p.code]}" fill="${fillFor(v, min, max)}" data-code="${p.code}"><title>${p.nameEn}: ${v == null ? 'no data' : ds.format(v)}</title></path>`;
  }).join('');
  return { svg: `<svg viewBox="${MAP_VIEWBOX}" role="img" aria-label="Map of Indonesia's 38 provinces coloured by value">${paths}</svg>`, min, max };
}

function rankList(ds) {
  return [...PROVINCES.list].sort((a, b) => ds.get(b) - ds.get(a)).map((p, i) =>
    `<li data-code="${p.code}"><span>${i + 1}. ${p.nameEn}</span><span class="rv">${ds.format(ds.get(p))}</span></li>`).join('');
}

export function render() {
  const ds = DATASETS[current];
  const { svg, min, max } = mapSvg(ds);
  return `
  <article>
    <p class="crumb"><a href="#/">Home</a> › <a href="#/regions">Regions</a></p>
    <div class="ind-head">
      <h1>Regions and provinces</h1>
      <p class="finding">Indonesia's 38 provinces, compared on the two measures for which complete, same-period data for every province was verified. In March 2026 the poverty rate ran from <strong>3.44% in Bali</strong> to <strong>30.41% in Central Papua</strong>.</p>
    </div>

    <section class="card">
      <h2>Province explorer</h2>
      <p>
        <label for="ds-select"><strong>Indicator</strong></label><br>
        <select class="control" id="ds-select">
          ${Object.entries(DATASETS).map(([k, d]) => `<option value="${k}" ${k === current ? 'selected' : ''}>${d.label}</option>`).join('')}
        </select>
      </p>
      <p class="small muted" id="ds-note">${ds.note}</p>
      <div class="region-layout">
        <div class="map-box">
          <div id="map-holder">${svg}</div>
          <div class="legend"><span id="legend-min">${ds.format(min)}</span>
            <span class="swatches">${RAMP.map(c => `<i style="background:${c}"></i>`).join('')}</span>
            <span id="legend-max">${ds.format(max)}</span><span>· grey would mean no data (none here)</span></div>
          <p class="province-detail" id="province-detail">Select a province on the map or in the ranking to see its figure.</p>
          <p><button class="btn secondary" id="ds-csv" type="button">Download this dataset as CSV</button></p>
        </div>
        <div>
          <h3 style="margin-top:0">Ranking, highest first</h3>
          <div class="rank-scroll"><ol class="rank-list" id="rank-list">${rankList(ds)}</ol></div>
        </div>
      </div>
    </section>

    <section class="card">
      <h2>About this data</h2>
      <dl class="meta-grid">
        <dt>Comparability</dt><dd>Each indicator here has its own geography version and first comparable period, checked per series. The province poverty table is shown for March 2026 only: before the 2022 Papuan province splits, BPS published the Papuan provinces combined, and old-boundary figures are never spliced onto the new provinces.</dd>
        <dt>Status</dt><dd>Poverty, March 2026: final as published. GRDP per capita, 2025: marked "very preliminary figures" (**) in the source publication; 2024 is "preliminary" (*).</dd>
        <dt>Sources</dt><dd><ul class="src-list">
          ${PROVINCES.poverty.sources.map(s => `<li>${s.title} — released ${s.release}. <a href="${s.url}" rel="noopener">bps.go.id</a></li>`).join('')}
          ${PROVINCES.grdp.sources.map(s => `<li>${s.title} — ${s.release}. <a href="${s.url}" rel="noopener">bps.go.id</a></li>`).join('')}
        </ul></dd>
        <dt>Map geometry</dt><dd>Province boundaries: "Indonesia GeoJSON &amp; TopoJSON Maps (38 Provinces)" by Deny Herianto and contributors, data licensed <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener">CC BY 4.0</a>. Changes made for this site: official BPS province codes were assigned by province name (the source file's codes collide for the four new Papuan provinces), and coordinates were projected and rounded for the web. The repository does not state where its boundary geometry originally came from; that gap is recorded here rather than hidden. Full detail on the <a href="#/sources">Sources page</a>.</dd>
      </dl>
    </section>
  </article>`;
}

export function mount() {
  const select = document.getElementById('ds-select');
  const detail = document.getElementById('province-detail');
  const byCode = Object.fromEntries(PROVINCES.list.map(p => [p.code, p]));

  const highlight = code => {
    document.querySelectorAll('#map-holder path').forEach(el =>
      el.style.stroke = el.dataset.code === code ? '#bc4b26' : '');
    document.querySelectorAll('#map-holder path').forEach(el =>
      el.style.strokeWidth = el.dataset.code === code ? '2.2' : '');
    document.querySelectorAll('#rank-list li').forEach(el =>
      el.classList.toggle('hot', el.dataset.code === code));
    const ds = DATASETS[current];
    if (code && byCode[code]) detail.textContent = ds.describe(byCode[code], ds.get(byCode[code]));
  };
  const wire = () => {
    document.querySelectorAll('#map-holder path').forEach(el =>
      el.addEventListener('click', () => highlight(el.dataset.code)));
    document.querySelectorAll('#rank-list li').forEach(el =>
      el.addEventListener('click', () => highlight(el.dataset.code)));
  };
  wire();

  select.addEventListener('change', () => {
    current = select.value;
    const ds = DATASETS[current];
    const { svg, min, max } = mapSvg(ds);
    document.getElementById('map-holder').innerHTML = svg;
    document.getElementById('rank-list').innerHTML = rankList(ds);
    document.getElementById('ds-note').textContent = ds.note;
    document.getElementById('legend-min').textContent = ds.format(min);
    document.getElementById('legend-max').textContent = ds.format(max);
    detail.textContent = 'Select a province on the map or in the ranking to see its figure.';
    wire();
  });

  document.getElementById('ds-csv')?.addEventListener('click', () => {
    const ds = DATASETS[current];
    downloadCsv(ds.csvName, ds.csvHead, PROVINCES.list.map(ds.csvRow));
  });
}
