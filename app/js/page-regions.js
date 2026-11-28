// Regions — the province explorer. Exactly two indicator/period
// combinations are offered, because those are the two for which complete
// 38-of-38-province data was verified from BPS: the poverty rate for
// March 2026 and GRDP per capita for 2025. The selector can only offer
// combinations that exist; a province with no data would be drawn in the
// "no data" hatch-grey and listed as no data — never as zero. (Both
// current datasets are complete, so that case does not arise today.)
//
// Data and geometry join on province_id, the stable internal slug — never
// on a BPS or Kemendagri code (audit P0-2). Both code namespaces travel in
// the data as an explicit crosswalk and in the CSV download.
import { PROVINCES } from '../data/provinces.js';
import { PROVINCE_PATHS, MAP_VIEWBOX } from '../data/provinces-geo.js';
import { fmtNum } from './format.js';
import { downloadCsv } from './csv.js';

const DATASETS = {
  poverty: {
    label: 'Poverty rate by province — March 2026 (%)',
    unit: '% of provincial population',
    period: 'March 2026',
    get: p => p.povertyPercent,
    format: v => fmtNum(v) + '%',
    describe: (p, v) => `${p.name} — poverty rate ${fmtNum(v)}% (March 2026)`,
    note: 'Share of the provincial population below the BPS poverty line, March 2026. All 38 provinces, from Table 8 of the BPS provincial poverty profile release of 5 August 2026.',
    status: 'Final as published.',
    finding: () => {
      const sorted = [...PROVINCES.list].sort((a, b) => a.povertyPercent - b.povertyPercent);
      const lo = sorted[0], hi = sorted[sorted.length - 1];
      return `In March 2026 the poverty rate ran from <strong>${fmtNum(lo.povertyPercent)}% in ${lo.name}</strong> to <strong>${fmtNum(hi.povertyPercent)}% in ${hi.name}</strong>.`;
    },
    csvName: 'nusaangka-poverty-by-province-2026-03.csv',
    csvHead: ['province_id', 'province', 'bps_code', 'kemendagri_code', 'poverty_percent', 'period'],
    csvRow: p => [p.id, p.name, p.bpsCode, p.kemendagriCode, p.povertyPercent, '2026-03'],
  },
  grdp: {
    label: 'GRDP per capita by province — 2025 (million Rp, current prices)',
    unit: 'million Rp per person, current prices',
    period: '2025',
    get: p => p.grdpMillionIdr,
    format: v => 'Rp' + fmtNum(v, 1) + 'm',
    describe: (p, v) => `${p.name} — GRDP per capita Rp${fmtNum(v, 1)} million (2025, current prices, very preliminary)`,
    note: 'Gross Regional Domestic Product per person at current prices (ADHB) — output per person, NOT average income and not take-home pay. A level, not a growth rate. All 38 provinces.',
    status: '⚠ Very preliminary figures (**) — the 2025 column is marked "very preliminary" in the source publication.',
    finding: () => {
      const sorted = [...PROVINCES.list].sort((a, b) => a.grdpMillionIdr - b.grdpMillionIdr);
      const lo = sorted[0], hi = sorted[sorted.length - 1];
      return `In 2025, GRDP per capita ran from <strong>Rp${fmtNum(lo.grdpMillionIdr, 1)} million in ${lo.name}</strong> to <strong>Rp${fmtNum(hi.grdpMillionIdr, 1)} million in ${hi.name}</strong> — output per person at current prices, not income. These 2025 figures are very preliminary (see status next to the selector).`;
    },
    csvName: 'nusaangka-grdp-per-capita-by-province-2025.csv',
    csvHead: ['province_id', 'province', 'bps_code', 'kemendagri_code', 'grdp_per_capita_million_idr_current_prices', 'period', 'status'],
    csvRow: p => [p.id, p.name, p.bpsCode, p.kemendagriCode, p.grdpMillionIdr, '2025', 'very preliminary'],
  },
};
let current = 'poverty';
let selectedId = null;

// Five-step colour ramp, light to deep navy; the square-root stretch keeps
// the many low-value provinces distinguishable when one or two values
// (Central Papua poverty; Jakarta GRDP) sit far above the rest.
const RAMP = ['#dbe7f3', '#a9c4de', '#6f97bd', '#3d6891', '#14406b'];
function fillFor(v, min, max) {
  if (v == null) return '#cccccc';
  const t = Math.sqrt((v - min) / (max - min || 1));
  return RAMP[Math.min(RAMP.length - 1, Math.floor(t * RAMP.length))];
}

// The actual numeric range of each of the five fill classes, derived from
// the same sqrt normalisation fillFor() uses: class k covers
// t in [k/5, (k+1)/5), i.e. v in [min + (max-min)(k/5)^2, ...).
function classRanges(ds, min, max) {
  return RAMP.map((color, k) => {
    const lo = min + (max - min) * Math.pow(k / RAMP.length, 2);
    const hi = k === RAMP.length - 1 ? max : min + (max - min) * Math.pow((k + 1) / RAMP.length, 2);
    return { color, lo, hi };
  });
}

function legendHtml(ds, min, max) {
  const rows = classRanges(ds, min, max).map(r =>
    `<span class="legend-class"><i style="background:${r.color}"></i>${ds.format(r.lo)} – ${ds.format(r.hi)}</span>`).join('');
  return `<div class="legend-classes">${rows}</div>
    <p class="small muted" style="margin:4px 0 0">Classes: five steps of a square-root scale between the lowest and highest province (${ds.unit}, ${ds.period}). Grey would mean no data (none here).</p>`;
}

function mapSvg(ds) {
  const values = PROVINCES.list.map(ds.get).filter(v => v != null);
  const min = Math.min(...values), max = Math.max(...values);
  const paths = PROVINCES.list.map(p => {
    const v = ds.get(p);
    // The persisted selection (module-level selectedId) is drawn already
    // highlighted, so a re-render never shows an unmarked map for a
    // province the ranking still calls selected (re-audit P1/P2).
    const sel = p.id === selectedId ? ' style="stroke:#bc4b26;stroke-width:2.2"' : '';
    return `<path d="${PROVINCE_PATHS[p.id]}" fill="${fillFor(v, min, max)}" data-id="${p.id}"${sel}><title>${p.name}: ${v == null ? 'no data' : ds.format(v)}</title></path>`;
  }).join('');
  return { svg: `<svg viewBox="${MAP_VIEWBOX}" role="img" aria-label="Map of Indonesia's 38 provinces coloured by value">${paths}</svg>`, min, max };
}

function rankList(ds) {
  return [...PROVINCES.list].sort((a, b) => ds.get(b) - ds.get(a)).map((p, i) =>
    `<li><button type="button" class="rank-btn" data-id="${p.id}" aria-pressed="${p.id === selectedId}"><span>${i + 1}. ${p.name}</span><span class="rv">${ds.format(ds.get(p))}</span></button></li>`).join('');
}

const byName = [...PROVINCES.list].sort((a, b) => a.name.localeCompare(b.name));

const DETAIL_HINT = 'Select a province on the map, in the ranking, or in the province list to see its figure.';

export function render() {
  const ds = DATASETS[current];
  const { svg, min, max } = mapSvg(ds);
  // Persist & reapply: if a province was selected before leaving this
  // page, every surface renders it selected again — the province select,
  // the map highlight, the ranking's aria-pressed (rankList reads
  // selectedId) and this detail panel all agree.
  const selProvince = selectedId ? PROVINCES.list.find(p => p.id === selectedId) : null;
  const detailText = selProvince ? ds.describe(selProvince, ds.get(selProvince)) : DETAIL_HINT;
  return `
  <article>
    <p class="crumb"><a href="#/">Home</a> › <a href="#/regions">Regions</a></p>
    <div class="ind-head">
      <h1>Regions and provinces</h1>
      <p class="finding">Indonesia's 38 provinces, compared on the two measures for which complete, same-period data for every province was verified. <span id="ds-finding">${ds.finding()}</span></p>
    </div>

    <section class="card">
      <h2>Province explorer</h2>
      <p>
        <label for="ds-select"><strong>Indicator</strong></label><br>
        <select class="control" id="ds-select">
          ${Object.entries(DATASETS).map(([k, d]) => `<option value="${k}" ${k === current ? 'selected' : ''}>${d.label}</option>`).join('')}
        </select>
      </p>
      <p class="small" id="ds-status"><strong>${ds.status}</strong></p>
      <p class="small muted" id="ds-note">${ds.note}</p>
      <p>
        <label for="prov-select"><strong>Province</strong> (keyboard alternative to the map and ranking)</label><br>
        <select class="control" id="prov-select">
          <option value="">Choose a province…</option>
          ${byName.map(p => `<option value="${p.id}" ${p.id === selectedId ? 'selected' : ''}>${p.name}</option>`).join('')}
        </select>
      </p>
      <div class="region-layout">
        <div class="map-box">
          <div id="map-holder">${svg}</div>
          <div id="legend-holder">${legendHtml(ds, min, max)}</div>
          <p class="province-detail" id="province-detail" aria-live="polite">${detailText}</p>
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
        <dt>Province codes</dt><dd>Province codes follow the BPS statistical working-area codes (Keputusan Kepala BPS No. 750 Tahun 2025). They differ from the Kemendagri administrative codes for the six Papuan provinces; the CSV download carries both, plus the stable province_id used to join data and map.</dd>
        <dt>GRDP per capita</dt><dd>Output per person at current prices — a measure of production divided by population. It is <strong>not</strong> average income and not take-home pay.</dd>
        <dt>Status</dt><dd>Poverty, March 2026: final as published. GRDP per capita, 2025: marked "very preliminary figures" (**) in the source publication; 2024 is "preliminary" (*).</dd>
        <dt>Sources</dt><dd><ul class="src-list">
          ${PROVINCES.poverty.sources.map(s => `<li>${s.title} — released ${s.release}. <a href="${s.url}" rel="noopener">bps.go.id</a></li>`).join('')}
          ${PROVINCES.grdp.sources.map(s => `<li>${s.title} — ${s.release}. <a href="${s.url}" rel="noopener">bps.go.id</a></li>`).join('')}
        </ul></dd>
        <dt>Map geometry</dt><dd>Province boundaries: "Indonesia GeoJSON &amp; TopoJSON Maps (38 Provinces)" by Deny Herianto and contributors, data licensed <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener">CC BY 4.0</a>. Changes made for this site: geometries are joined by province name to the site's stable province_id keys (the source file's own codes collide for the new Papuan provinces), the BPS codes in the data follow Keputusan Kepala BPS No. 750 Tahun 2025, and coordinates were projected and rounded for the web. The repository does not state where its boundary geometry originally came from; that gap is recorded here rather than hidden. Full detail on the <a href="#/sources">Sources page</a>.</dd>
      </dl>
    </section>
  </article>`;
}

export function mount() {
  const select = document.getElementById('ds-select');
  const provSelect = document.getElementById('prov-select');
  const detail = document.getElementById('province-detail');
  const byId = Object.fromEntries(PROVINCES.list.map(p => [p.id, p]));

  const highlight = id => {
    selectedId = id || null;
    document.querySelectorAll('#map-holder path').forEach(el => {
      el.style.stroke = el.dataset.id === selectedId ? '#bc4b26' : '';
      el.style.strokeWidth = el.dataset.id === selectedId ? '2.2' : '';
    });
    document.querySelectorAll('#rank-list .rank-btn').forEach(el => {
      el.setAttribute('aria-pressed', String(el.dataset.id === selectedId));
      el.classList.toggle('hot', el.dataset.id === selectedId);
    });
    if (provSelect.value !== (selectedId ?? '')) provSelect.value = selectedId ?? '';
    const ds = DATASETS[current];
    if (selectedId && byId[selectedId]) detail.textContent = ds.describe(byId[selectedId], ds.get(byId[selectedId]));
    else detail.textContent = DETAIL_HINT;
  };
  const wire = () => {
    document.querySelectorAll('#map-holder path').forEach(el =>
      el.addEventListener('click', () => highlight(el.dataset.id)));
    document.querySelectorAll('#rank-list .rank-btn').forEach(el =>
      el.addEventListener('click', () => highlight(el.dataset.id)));
  };
  wire();
  // Reapply the persisted selection to the live DOM as well (select value,
  // map stroke, aria-pressed, detail panel) so all four stay consistent
  // after leaving and returning to this page.
  if (selectedId && byId[selectedId]) highlight(selectedId);
  provSelect.addEventListener('change', () => highlight(provSelect.value || null));

  select.addEventListener('change', () => {
    current = select.value;
    const ds = DATASETS[current];
    const { svg, min, max } = mapSvg(ds);
    document.getElementById('map-holder').innerHTML = svg;
    document.getElementById('rank-list').innerHTML = rankList(ds);
    document.getElementById('legend-holder').innerHTML = legendHtml(ds, min, max);
    document.getElementById('ds-note').textContent = ds.note;
    document.getElementById('ds-status').innerHTML = `<strong>${ds.status}</strong>`;
    document.getElementById('ds-finding').innerHTML = ds.finding();
    wire();
    if (selectedId && byId[selectedId]) highlight(selectedId);
    else detail.textContent = DETAIL_HINT;
  });

  document.getElementById('ds-csv')?.addEventListener('click', () => {
    const ds = DATASETS[current];
    downloadCsv(ds.csvName, ds.csvHead, PROVINCES.list.map(ds.csvRow));
  });
}
