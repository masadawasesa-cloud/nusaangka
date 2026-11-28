// Poverty — the BPS national poverty measure, March series. Rate and
// headcount always travel together and always from the same release: the
// poverty line itself is recalculated for every period.
import { POVERTY } from '../data/poverty.js';
import { indicatorPage, mountIndicator } from './indicator.js';
import { lineChart } from './charts.js';
import { fmtPct, fmtNum } from './format.js';

const pts = POVERTY.points; // [year, percent, million]
const latest = pts[pts.length - 1];
const first = pts[0];
const prev = pts[pts.length - 2];
const pandemicPeak = pts.filter(p => p[0] === '2021')[0];

function build() {
  const points = pts.map(([y, v]) => ({ x: Number(y), y: v, title: `March ${y}: ${fmtPct(v)}` }));
  const chartSvg = lineChart({
    points, yMin: 7, yMax: 12,
    yTicks: [8, 10, 12], yFormat: v => fmtPct(v, 0),
    xTicks: pts.filter((_, i) => i % 2 === 1).map(([y]) => ({ x: Number(y), label: y })),
    xMin: 2014.6, xMax: 2026.4,
    label: 'Line chart of the poverty rate in Indonesia, March 2015 to March 2026',
  });
  const tableRows = [...pts].reverse().map(([y, pc, mn]) => [
    `March ${y}`, fmtPct(pc), fmtNum(mn) + ' million',
  ]);
  const cfg = {
    topicLabel: 'Poverty', topicRoute: 'poverty',
    title: 'Poverty',
    finding: `Poverty fell to <strong>${fmtPct(latest[1])} in March ${latest[0]}</strong> — ${fmtNum(latest[2])} million people — the lowest rate in this March series, down from ${fmtPct(first[1])} in March ${first[0]}.`,
    latest: {
      value: fmtPct(latest[1]),
      meta: `March ${latest[0]} · share of the population below the BPS poverty line · ${fmtNum(latest[2])} million people`,
      basis: `${(prev[1] - latest[1]).toFixed(2)} percentage points below March ${prev[0]} (${fmtPct(prev[1])}, ${fmtNum(prev[2])} million people).`,
    },
    points: [
      `The pandemic interruption is visible in the series: the rate rose to ${fmtPct(pandemicPeak[1])} in March ${pandemicPeak[0]} before resuming its long fall.`,
      `BPS recalculates the poverty line (Garis Kemiskinan) for every period, so the line moves as prices and consumption patterns change. The rate and the headcount on this page always come from the same release, never mixed.`,
      `March figures are published with a lag: the March ${latest[0]} poverty profile was released on 5 August ${latest[0]}.`,
    ],
    chartTitle: 'Poverty rate, Indonesia, March 2015 – March 2026 (% of population)',
    chartSvg,
    chartValue: `Selected: March ${latest[0]}: ${fmtPct(latest[1])} (latest). Tap, click or focus any point for its value.`,
    chartNote: 'March readings of the BPS national poverty measure. Tap, click or focus any point for its exact value.',
    tableTitle: 'Data table — poverty rate and headcount, March series',
    tableHead: ['Period', 'Poverty rate', 'People in poverty'],
    tableRows,
    csvName: 'nusaangka-poverty-march.csv',
    csvHead: ['period', 'poverty_percent', 'people_in_poverty_million'],
    csvRows: pts.map(([y, pc, mn]) => [`${y}-03`, pc, mn]),
    meta: [
      ['Indicator', 'Poverty rate: the percentage of the population whose monthly per-capita expenditure falls below the poverty line.'],
      ['Definition', 'The BPS national poverty measure. The poverty line (Garis Kemiskinan) is the minimum monthly per-capita expenditure for food and non-food basic needs, recalculated for each period from the National Socioeconomic Survey (Susenas).'],
      ['Coverage', 'National, March readings, 2015–2026. Province figures for March 2026 are on the <a href="#/regions">Regions page</a>.'],
      ['Status', 'Final as published.'],
      ['Publisher', 'BPS — Statistics Indonesia, poverty profile release (Berita Resmi Statistik) No. 80/08/Th. XXIX, 5 August 2026, whose Figure 1 carries the whole series.'],
    ],
    sources: POVERTY.sources,
  };
  return cfg;
}

export function render() { return indicatorPage(build()); }
export function mount() { mountIndicator(build()); }
