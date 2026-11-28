// Home — one identity sentence, the five headline indicators (each with
// its own latest period; the section heading says so, because the five do
// not share one date), the latest BPS releases, and the topic index.
import { INFLATION } from '../data/inflation.js';
import { GDP } from '../data/gdp.js';
import { UNEMPLOYMENT } from '../data/unemployment.js';
import { POVERTY } from '../data/poverty.js';
import { POPULATION } from '../data/population.js';
import { sparkline, sparkbars } from './charts.js';
import { fmtPct, fmtNum, monthLabel, quarterLabel } from './format.js';

const inf = INFLATION.points, infLast = inf[inf.length - 1], infPrev = inf[inf.length - 2];
const gdp = GDP.points, gdpLast = gdp[gdp.length - 1], gdpPrev = gdp[gdp.length - 2];
const tpt = UNEMPLOYMENT.points, tptLast = tpt[tpt.length - 1], tptPrev = tpt[tpt.length - 2];
const pov = POVERTY.points, povLast = pov[pov.length - 1], povPrev = pov[pov.length - 2];
const popYears = Object.keys(POPULATION.years).map(Number);
const popMid = POPULATION.years[2025].totalThousand, popBase = POPULATION.years[2020].totalThousand;

function kpi({ name, value, period, change, chart, route, badge = '' }) {
  return `<a class="kpi" href="#/${route}">
    <p class="kpi-name">${name}${badge}</p>
    <p class="kpi-value num">${value}</p>
    <p class="kpi-period">${period}</p>
    <p class="kpi-change">${change}</p>
    ${chart}
  </a>`;
}

export function render() {
  const cards = [
    kpi({
      name: 'Inflation (CPI)', value: fmtPct(infLast[1]),
      period: `${monthLabel(infLast[0], true)} · year-on-year`,
      change: `<span class="arrow">${infLast[1] < infPrev[1] ? '▼' : '▲'}</span> ${(infPrev[1] - infLast[1]).toFixed(2)} pts vs the ${monthLabel(infPrev[0])} rate (${fmtPct(infPrev[1])})`,
      chart: sparkline(inf.filter(p => p[0] >= '2023-01').map(p => p[1])),
      route: 'inflation',
    }),
    kpi({
      name: 'Economic growth (GDP)', value: fmtPct(gdpLast[1]),
      period: `${quarterLabel(gdpLast[0])} · year-on-year`,
      change: `<span class="arrow">${gdpLast[1] > gdpPrev[1] ? '▲' : '▼'}</span> ${Math.abs(gdpLast[1] - gdpPrev[1]).toFixed(2)} pts vs ${quarterLabel(gdpPrev[0])} (${fmtPct(gdpPrev[1])})`,
      chart: sparkbars(gdp.map(p => p[1])),
      route: 'growth',
    }),
    kpi({
      name: 'Unemployment (TPT)', value: fmtPct(tptLast[1]),
      period: `August ${tptLast[0]} · % of labour force`,
      change: `<span class="arrow">${tptLast[1] < tptPrev[1] ? '▼' : '▲'}</span> ${(tptPrev[1] - tptLast[1]).toFixed(2)} pts vs August ${tptPrev[0]} (${fmtPct(tptPrev[1])})`,
      chart: sparkline(tpt.map(p => p[1])),
      route: 'employment',
    }),
    kpi({
      name: 'Poverty rate', value: fmtPct(povLast[1]),
      period: `March ${povLast[0]} · ${fmtNum(povLast[2])} million people`,
      change: `<span class="arrow">${povLast[1] < povPrev[1] ? '▼' : '▲'}</span> ${(povPrev[1] - povLast[1]).toFixed(2)} pts vs March ${povPrev[0]} (${fmtPct(povPrev[1])})`,
      chart: sparkline(pov.map(p => p[1])),
      route: 'poverty',
    }),
    kpi({
      name: 'Population', value: fmtNum(popMid / 1000, 1) + 'm',
      period: `Mid-2025 · ${fmtNum(popMid)} thousand`,
      change: `<span class="arrow">▲</span> ${(((popMid / popBase) - 1) * 100).toFixed(1)}% vs 2020, same projection`,
      chart: sparkbars(popYears.map(y => POPULATION.years[y].totalThousand / 1000)),
      route: 'population', badge: '<span class="badge">Projection</span>',
    }),
  ].join('');

  return `
  <section>
    <p class="kicker">Official statistics, checked and sourced</p>
    <h1 class="home-title">Indonesia, in figures you can verify</h1>
    <p class="finding">NusaAngka is an independent portal of Indonesia's official statistics: every figure shows its period, its comparison basis and its BPS source, so any number here can be traced to the release it came from.</p>
  </section>

  <section>
    <h2 class="section-title">Latest available indicators</h2>
    <p class="section-sub">Each indicator uses its latest included reference period — the five do not share one date, and none is labelled with a month it does not belong to.</p>
    <div class="kpi-grid">${cards}</div>
  </section>

  <section>
    <h2 class="section-title">Latest BPS releases used here</h2>
    <p class="section-sub">The releases this portal's current figures come from, newest first.</p>
    <div class="card" style="margin-top:0">
      <ul class="release-list">
        <li><span class="release-date">5 November 2026</span><br>
          <a href="#/growth">Economy grows ${fmtPct(gdpLast[1])} year-on-year in ${quarterLabel(gdpLast[0])}</a>
          <p>GDP release No. 111/11/Th. XXIX — the single vintage behind this site's whole growth series.</p></li>
        <li><span class="release-date">5 November 2026</span><br>
          <a href="#/employment">Open unemployment at ${fmtPct(tptLast[1])} in August ${tptLast[0]}</a>
          <p>Labour force release No. 113/11/Th. XXIX — August round of Sakernas.</p></li>
        <li><span class="release-date">2 November 2026</span><br>
          <a href="#/inflation">Inflation at ${fmtPct(infLast[1])} year-on-year in ${monthLabel(infLast[0], true)}</a>
          <p>Monthly consumer price release.</p></li>
        <li><span class="release-date">5 August 2026</span><br>
          <a href="#/poverty">Poverty falls to ${fmtPct(povLast[1])} in March ${povLast[0]}</a>
          <p>Poverty profile release No. 80/08/Th. XXIX — March figures arrive in August; the lag is normal.</p></li>
      </ul>
    </div>
  </section>

  <section>
    <h2 class="section-title">Browse by topic</h2>
    <div class="topic-grid">
      <a class="topic" href="#/inflation"><h3>Prices and inflation</h3><p>Consumer prices, year-on-year, monthly to ${monthLabel(infLast[0], true)} — with the 2024 base-year break marked, not hidden.</p></a>
      <a class="topic" href="#/growth"><h3>Economic growth</h3><p>GDP growth by quarter, nine quarters from one BPS vintage so no point is a leftover of an older revision.</p></a>
      <a class="topic" href="#/employment"><h3>Employment</h3><p>The open unemployment rate, August Sakernas rounds 2015–2026, compared like with like.</p></a>
      <a class="topic" href="#/poverty"><h3>Poverty</h3><p>The national poverty rate and headcount, March series 2015–2026, rate and people always together.</p></a>
      <a class="topic" href="#/population"><h3>Population</h3><p>The BPS–Bappenas projection to 2050, with an age pyramid whose axis never moves. Labelled projection throughout.</p></a>
      <a class="topic" href="#/regions"><h3>Regions and provinces</h3><p>All 38 provinces on one map: poverty in March 2026 and GRDP per person in 2025, with the full ranking beside it.</p></a>
      <a class="topic" href="#/sources"><h3>Sources and glossary</h3><p>Every dataset, its publisher document, its three dates, the rules this site follows, and the terms explained.</p></a>
    </div>
  </section>`;
}
