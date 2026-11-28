// Prices — consumer price inflation (CPI / IHK), year-on-year rates as
// published by BPS. The chart plots the published rates, never index
// levels, so nothing is spliced across the January 2024 base-year break.
//
// Density honesty (audit P1-12): monthly values exist from January 2023.
// The three December-only points for 2020–2022 are drawn as a separate
// dashed context segment, labelled as such — never as a continuous line
// that would pretend to be a monthly path.
import { INFLATION } from '../data/inflation.js';
import { indicatorPage, mountIndicator } from './indicator.js';
import { lineChart } from './charts.js';
import { fmtPct, monthLabel, monthIndex } from './format.js';

const pts = INFLATION.points; // [period, value, sourceIndex]
const latest = pts[pts.length - 1];
const previous = pts[pts.length - 2];
const peak = pts.reduce((a, b) => (b[1] > a[1] ? b : a));
const trough = pts.reduce((a, b) => (b[1] < a[1] ? b : a));

function build() {
  const toPoint = ([p, v]) => ({
    x: monthIndex(p), y: v,
    title: `${monthLabel(p, true)}: ${fmtPct(v)} yoy`,
  });
  const contextPts = pts.filter(p => p[0] < '2023-01').map(toPoint);
  const mainPts = pts.filter(p => p[0] >= '2023-01').map(toPoint);
  const points = [...contextPts, ...mainPts];
  // Year labels sit at each July (and at the first point, Dec 2020) so the
  // December-only early points do not crowd two labels together.
  const xTicks = [{ x: monthIndex('2020-12'), label: '2020' },
    ...[2021, 2022, 2023, 2024, 2025, 2026].map(y => ({ x: monthIndex(`${y}-07`), label: String(y) }))];
  const chartSvg = lineChart({
    points,
    series: [{ points: contextPts, dashed: true }, { points: mainPts, dashed: false }],
    contextLabel: 'December only, annual context',
    contextLabelAt: { x: monthIndex('2021-06'), y: 5.9 },
    yMin: -1, yMax: 6.5,
    yTicks: [0, 2, 4, 6], yFormat: v => fmtPct(v, 0),
    xTicks, xMin: monthIndex('2020-12') - 2, xMax: monthIndex('2026-10') + 2,
    breakX: monthIndex('2024-01'), breakLabel: 'Jan 2024: CPI base year becomes 2022=100',
    label: 'Line chart of annual consumer price inflation in Indonesia: monthly, January 2023 to October 2026, with December 2020, 2021 and 2022 as dashed annual context',
  });

  const tableRows = [...pts].reverse().map(([p, v, s]) => [
    monthLabel(p, true), fmtPct(v), INFLATION.sources[s].release,
  ]);
  const cfg = {
    topicLabel: 'Prices', topicRoute: 'inflation',
    title: 'Prices and inflation',
    finding: `Annual inflation was <strong>${fmtPct(latest[1])} in ${monthLabel(latest[0], true)}</strong> — down from the highest included observation, ${fmtPct(peak[1])} in ${monthLabel(peak[0], true)}, after a brief negative reading in ${monthLabel(trough[0], true)}.`,
    latest: {
      value: fmtPct(latest[1]),
      meta: `${monthLabel(latest[0], true)} · year-on-year · Indonesia`,
      basis: `The year-on-year rate was ${(previous[1] - latest[1]).toFixed(2)} percentage points ${latest[1] < previous[1] ? 'lower' : 'higher'} than in ${monthLabel(previous[0], true)} (${fmtPct(previous[1])}). This page shows the year-on-year rate only.`,
    },
    points: [
      `Highest included observation: <strong>${fmtPct(peak[1])}</strong> (${monthLabel(peak[0], true)}). Lowest included observation: <strong>${fmtPct(trough[1])}</strong> (${monthLabel(trough[0], true)}) — the only negative value, a year-on-year fall in prices. "Included" matters: before 2023 this series holds December readings only, so these are extremes of the observations shown, not of every month since 2020.`,
      `Series break, January 2024: the CPI base year changed from 2018=100 to 2022=100 and coverage widened from 90 cities to 150 regencies/cities. Index levels are not comparable across the break, so this page plots the <em>published rates</em> only and never recomputes them.`,
      `Monthly values run from January 2023; for 2020–2022 the series holds December values only, drawn on the chart as a separate dashed context segment.`,
    ],
    chartTitle: 'Annual consumer price inflation, Indonesia (% year-on-year)',
    chartSub: 'Monthly Jan 2023–Oct 2026, with annual (December) context from 2020',
    chartSvg,
    chartValue: `Selected: ${monthLabel(latest[0], true)}: ${fmtPct(latest[1])} yoy (latest). Tap, click or focus any point for its value.`,
    chartNote: 'Solid line: monthly readings, January 2023 – October 2026. Dashed segment: December 2020, 2021 and 2022 only — annual context, not a monthly path. Vertical dashed line: January 2024, where the CPI base year and coverage changed. Source: BPS consumer price releases (listed below).',
    tableTitle: 'Data table — year-on-year inflation rate',
    tableHead: ['Period', 'Inflation (% yoy)', 'BPS release'],
    tableRows,
    csvName: 'nusaangka-inflation-yoy.csv',
    csvHead: ['period', 'inflation_percent_yoy', 'bps_release_date'],
    csvRows: pts.map(([p, v, s]) => [p, v, INFLATION.sources[s].release]),
    meta: [
      ['Indicator', 'Consumer price inflation, year-on-year rate, percent.'],
      ['Definition', 'The Consumer Price Index (CPI; Indonesian: Indeks Harga Konsumen, IHK) tracks the price of a basket of goods and services bought by households. The year-on-year rate compares the index with the same month one year earlier.'],
      ['Coverage', 'National. Monthly from January 2023; December readings only for 2020–2022. From January 2024 the CPI covers 150 regencies/cities on a 2022=100 base; before that, 90 cities on a 2018=100 base.'],
      ['Status', 'Final as published by BPS.'],
      ['Publisher', 'BPS — Statistics Indonesia, monthly consumer price release (Berita Resmi Statistik).'],
    ],
    sources: INFLATION.sources,
  };
  return cfg;
}

export function render() { return indicatorPage(build()); }
export function mount() { mountIndicator(build); }
