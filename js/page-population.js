// Population — everything on this page is the BPS–Bappenas population
// PROJECTION (Trend scenario, 2020 Census base), never a census count, and
// it is labelled that way everywhere. The pyramid's axis is locked at
// 13 million for every year, so shapes can be compared across years
// without the scale quietly moving.
import { POPULATION } from '../data/population.js';
import { barChart, scaleLinear, narrowViewport, wireValuePanel, watchBreakpoint } from './charts.js';
import { fmtNum } from './format.js';
import { downloadCsv } from './csv.js';

const YEARS = Object.keys(POPULATION.years).map(Number);
const AXIS_MAX = 13000; // thousand people; the largest group (women 75+, 2050) is 12,758
let currentYear = 2025;

const totalOf = y => POPULATION.years[y].totalThousand;
const groupOf = (y, age) => POPULATION.years[y].groups.find(g => g[0] === age);

function pyramidSvg(year) {
  const groups = POPULATION.years[year].groups;
  const narrow = narrowViewport();
  const W = narrow ? 420 : 760, rowH = 21, gap = 3, top = 8, axisH = 24;
  const H = top + groups.length * (rowH + gap) + axisH;
  const fs = narrow ? 13 : 11.5;
  // Age labels live in an empty centre gutter (audit P1-10): men's bars end
  // at the gutter's left edge, women's bars start at its right edge, and no
  // bar ever sits behind a label.
  const cx = W / 2, gutter = narrow ? 34 : 40; // half-width of the label gutter
  const half = cx - gutter - 6;
  const X = scaleLinear([0, AXIS_MAX], [0, half]);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Population pyramid for ${year}, projected">`;
  s += `<rect x="${cx - gutter}" y="${top}" width="${gutter * 2}" height="${H - axisH - top}" fill="#f3ecd9"/>`;
  for (const t of [0, 4000, 8000, 12000]) {
    for (const side of [-1, 1]) {
      const x = cx + side * (gutter + X(t));
      s += `<line x1="${x}" y1="${top}" x2="${x}" y2="${H - axisH}" stroke="#e2dac4"/>`;
      s += `<text x="${x}" y="${H - 6}" text-anchor="middle" font-size="${fs}" fill="#44536a">${t / 1000}m</text>`;
    }
  }
  // Youngest at the bottom: draw the oldest group (75+) first, at the top.
  [...groups].reverse().forEach((g, i) => {
    const [age, male, female] = g;
    const y = top + i * (rowH + gap);
    const mw = X(male), fw = X(female);
    s += `<rect x="${(cx - gutter - mw).toFixed(1)}" y="${y}" width="${mw.toFixed(1)}" height="${rowH}" fill="#14406b" rx="2"><title>Men, ${age}, ${year}: ${fmtNum(male)} thousand</title></rect>`;
    s += `<rect x="${cx + gutter}" y="${y}" width="${fw.toFixed(1)}" height="${rowH}" fill="#bc4b26" rx="2"><title>Women, ${age}, ${year}: ${fmtNum(female)} thousand</title></rect>`;
    if (!narrow) {
      s += `<text x="${cx - gutter - mw - 6}" y="${y + rowH / 2 + 4}" text-anchor="end" font-size="11" fill="#0e2f50">${fmtNum(male / 1000, 1)}m</text>`;
      s += `<text x="${cx + gutter + fw + 6}" y="${y + rowH / 2 + 4}" font-size="11" fill="#0e2f50">${fmtNum(female / 1000, 1)}m</text>`;
    }
    s += `<text x="${cx}" y="${y + rowH / 2 + 4}" text-anchor="middle" font-size="${fs}" font-weight="600" fill="#1b2735">${age}</text>`;
  });
  return s + '</svg>';
}

function pyramidTable(year) {
  return POPULATION.years[year].groups.map(([age, m, f, t]) =>
    `<tr><td>${age}</td><td>${fmtNum(m)}</td><td>${fmtNum(f)}</td><td>${fmtNum(t)}</td></tr>`).join('') +
    `<tr><td><strong>All ages</strong></td><td colspan="3"><strong>${fmtNum(totalOf(year))} thousand</strong></td></tr>`;
}

// Built by a function (not inline in render) so a breakpoint-crossing
// redraw can rebuild the same chart in the new width class.
function totalsChartSvg() {
  return barChart({
    bars: YEARS.map(y => ({
      label: String(y), value: totalOf(y) / 1000,
      title: `${y}: ${fmtNum(totalOf(y))} thousand (projection)`,
      color: y === 2025 ? '#bc4b26' : '#14406b',
    })),
    yMin: 0, yMax: 360, yTicks: [0, 100, 200, 300], yFormat: v => fmtNum(v, v % 1 ? 1 : 0),
    label: 'Bar chart of projected total population of Indonesia, 2020 to 2050, in millions',
  });
}

export function render() {
  const mid = POPULATION.years[2025];
  const g75a = groupOf(2020, '75+')[3], g75b = groupOf(2050, '75+')[3];
  const totalsChart = totalsChartSvg();
  const growthPct = ((totalOf(2025) / totalOf(2020)) - 1) * 100;
  return `
  <article>
    <p class="crumb"><a href="#/">Home</a> › <a href="#/population">Population</a></p>
    <div class="ind-head">
      <h1>Population <span class="badge">Projection</span></h1>
      <p class="finding">Indonesia's population is projected at <strong>${fmtNum(totalOf(2025) / 1000, 1)} million in mid-2025</strong> and ${fmtNum(totalOf(2050) / 1000, 1)} million by 2050. The oldest group grows fastest: the population aged 75+ rises from ${fmtNum(g75a / 1000, 1)} million in 2020 to ${fmtNum(g75b / 1000, 1)} million in 2050.</p>
      <div class="latest">
        <span class="latest-value num">${fmtNum(totalOf(2025) / 1000, 1)} million</span>
        <span class="latest-meta"><strong>Mid-2025 · projection (${fmtNum(totalOf(2025))} thousand) · Indonesia</strong><br>
        ${growthPct.toFixed(1)}% above the 2020 figure of the same projection (${fmtNum(totalOf(2020) / 1000, 1)} million). A projection is an estimate built on the 2020 Census, not a count.</span>
      </div>
      <ul class="points">
        <li>Every figure on this page — including the 2020 column, the projection's smoothed base year — comes from one edition and one scenario of the BPS–Bappenas projection. Census counts are never mixed into it.</li>
        <li>The 75+ group combines BPS's printed 75–79 and 80+ cells, the grouping BPS itself uses for this data in its statistical tables.</li>
        <li>Rounding tolerance: BPS rounds each published cell, so adding a group's rounded men and women can differ from that group's published total by up to about 0.04 thousand (40 people). The headline year totals on this page are the published totals — they are not claimed to be the exact sum of the rounded group cells.</li>
      </ul>
    </div>

    <section class="card chart-box">
      <h2>Total population, Indonesia, 2020 – 2050 (projection, million people)</h2>
      <p class="chart-value" id="chart-value" aria-live="polite">Selected: 2025: ${fmtNum(totalOf(2025))} thousand (projection). Tap, click or focus any bar for its value.</p>
      <div id="chart-holder">${totalsChart}</div>
      <p class="chart-note">Five-year steps of the projection. The orange bar is mid-2025, the latest figure this portal headlines.</p>
    </section>

    <section class="card pyr-box">
      <h2>Population pyramid — pick a year</h2>
      <p class="pyr-legend"><span><i style="background:#14406b"></i>Men</span><span><i style="background:#bc4b26"></i>Women</span><span class="badge">Projection</span></p>
      <div class="year-picker" role="group" aria-label="Projection year">
        ${YEARS.map(y => `<button type="button" data-year="${y}" aria-pressed="${y === currentYear}">${y}</button>`).join('')}
      </div>
      <p class="finding" style="margin:6px 0">Year <strong id="pyr-year">${currentYear}</strong> — total <strong id="pyr-total">${fmtNum(totalOf(currentYear))} thousand</strong> people (projection)</p>
      <div id="pyr-svg">${pyramidSvg(currentYear)}</div>
      <p class="chart-note">Horizontal axis locked at 13 million for every year, so the pyramids can be compared honestly. Values in million people; the table below gives the exact figures in thousand, as published.</p>
      <p><button class="btn secondary" id="pyr-csv" type="button">Download this year's pyramid as CSV</button></p>
      <div class="table-scroll" style="max-height:340px">
        <table class="data">
          <caption>Population by age group and sex for the selected year (thousand people, projection)</caption>
          <thead><tr><th scope="col">Age group</th><th scope="col">Men (thousand)</th><th scope="col">Women (thousand)</th><th scope="col">Total (thousand)</th></tr></thead>
          <tbody id="pyr-table">${pyramidTable(currentYear)}</tbody>
        </table>
      </div>
      <p class="chart-note">Group totals are the published figures; because each cell is rounded, a group's men plus women can differ from its published total by up to about 0.04 thousand.</p>
    </section>

    <section class="card">
      <h2>Data table — total population by projection year</h2>
      <p><button class="btn" id="csv-btn" type="button">Download this table as CSV</button></p>
      <div class="table-scroll">
        <table class="data">
          <caption>Total population by projection year (published totals)</caption>
          <thead><tr><th scope="col">Year (mid-year)</th><th scope="col">Population (thousand)</th><th scope="col">Population (million)</th></tr></thead>
          <tbody>${YEARS.map(y => `<tr><td>${y}</td><td>${fmtNum(totalOf(y))}</td><td>${fmtNum(totalOf(y) / 1000, 1)}</td></tr>`).join('')}</tbody>
        </table>
      </div>
    </section>

    <section class="card">
      <h2>About this indicator</h2>
      <dl class="meta-grid">
        <dt>Indicator</dt><dd>Total population and population by five-year age group and sex, thousand people, mid-year.</dd>
        <dt>Definition</dt><dd>A population projection: the 2020 Census population carried forward with assumed fertility, mortality and migration (Trend scenario — fertility easing towards 1.9 children per woman). It estimates the population; it does not count it.</dd>
        <dt>Status</dt><dd>Projection — labelled as such everywhere on this page. One edition, one scenario for all years shown.</dd>
        <dt>Method note</dt><dd>BPS publishes 17 age groups ending in 75–79 and 80+. This page's 75+ row is the sum of those two printed cells — a documented grouping, not an interpolation; it matches BPS's own statistical-table grouping for this data exactly.</dd>
        <dt>Publisher</dt><dd>BPS with Bappenas (and UNFPA support) — <em>Indonesia Population Projection 2020–2050, Result of the 2020 Population Census</em>, publication No. 04100.2304, released 16 May 2023. Appendix 1, Tables 1.1.1–1.1.3.</dd>
        <dt>Sources</dt><dd><ul class="src-list"><li>${POPULATION.source.title} — released ${POPULATION.source.release}. <a href="${POPULATION.source.url}" rel="noopener">bps.go.id</a></li></ul>
        Data snapshot taken 28 November 2026. See <a href="#/sources">Sources &amp; glossary</a>.</dd>
      </dl>
    </section>
  </article>`;
}

export function mount() {
  wireValuePanel(document.getElementById('chart-value'), document.getElementById('chart-holder'));
  // Breakpoint-crossing redraw (re-audit P1): both charts rebuild in the
  // new width class; the pyramid keeps the year selected in currentYear.
  const holder = document.getElementById('chart-holder');
  if (holder) watchBreakpoint(holder, () => { holder.innerHTML = totalsChartSvg(); });
  const pyrHolder = document.getElementById('pyr-svg');
  if (pyrHolder) watchBreakpoint(pyrHolder, () => { pyrHolder.innerHTML = pyramidSvg(currentYear); });
  const buttons = [...document.querySelectorAll('.year-picker button')];
  const apply = y => {
    currentYear = y;
    buttons.forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.year) === y)));
    document.getElementById('pyr-year').textContent = y;
    document.getElementById('pyr-total').textContent = fmtNum(totalOf(y)) + ' thousand';
    document.getElementById('pyr-svg').innerHTML = pyramidSvg(y);
    document.getElementById('pyr-table').innerHTML = pyramidTable(y);
  };
  buttons.forEach(b => b.addEventListener('click', () => apply(Number(b.dataset.year))));
  document.getElementById('pyr-csv')?.addEventListener('click', () =>
    downloadCsv(`nusaangka-population-pyramid-${currentYear}.csv`,
      ['age_group', 'men_thousand', 'women_thousand', 'total_thousand', 'status'],
      POPULATION.years[currentYear].groups.map(([a, m, f, t]) => [a, m, f, t, 'projection'])));
  document.getElementById('csv-btn')?.addEventListener('click', () =>
    downloadCsv('nusaangka-population-totals.csv',
      ['year_mid_year', 'population_thousand', 'status'],
      YEARS.map(y => [y, totalOf(y), 'projection'])));
}
