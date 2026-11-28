// Growth — GDP growth, year-on-year. All nine quarters come from ONE BPS
// release (No. 111/11/Th. XXIX, 5 Nov 2026): the earlier quarters are the
// values its Figure 8 chart prints, the last two also its Table 5. Nothing
// is extended from other releases, because BPS revises past quarters.
import { GDP } from '../data/gdp.js';
import { indicatorPage, mountIndicator } from './indicator.js';
import { barChart } from './charts.js';
import { fmtPct, quarterLabel } from './format.js';

const pts = GDP.points; // [period, value]
const latest = pts[pts.length - 1];
const prevQ = pts[pts.length - 2];
const yearAgo = pts[pts.length - 5];
const lo = pts.reduce((a, b) => (b[1] < a[1] ? b : a));
const hi = pts.reduce((a, b) => (b[1] > a[1] ? b : a));

function build() {
  const chartSvg = barChart({
    bars: pts.map(([p, v]) => ({
      label: `${p.slice(5)} ’${p.slice(2, 4)}`, value: v,
      title: `${quarterLabel(p)}: ${fmtPct(v)} yoy`,
      color: p === latest[0] ? '#bc4b26' : '#14406b',
    })),
    yMin: 0, yMax: 6.5, yTicks: [0, 2, 4, 6], yFormat: v => fmtPct(v, 0),
    // Axis ticks stay whole percents; the label above each bar keeps two
    // decimals (5.47%, not 5%) — see barChart's valueFormat (re-audit P2).
    valueFormat: v => fmtPct(v),
    label: 'Bar chart of Indonesian GDP growth, year-on-year, Q3 2024 to Q3 2026',
  });
  const tableRows = [...pts].reverse().map(([p, v]) => [quarterLabel(p), fmtPct(v)]);
  const cfg = {
    topicLabel: 'Growth', topicRoute: 'growth',
    title: 'Economic growth (GDP)',
    finding: `Indonesia's economy grew <strong>${fmtPct(latest[1])} year-on-year in ${quarterLabel(latest[0])}</strong>. Across the nine quarters of this series, growth held between ${fmtPct(lo[1])} (${quarterLabel(lo[0])}) and ${fmtPct(hi[1])} (${quarterLabel(hi[0])}).`,
    latest: {
      value: fmtPct(latest[1]),
      meta: `${quarterLabel(latest[0])} · year-on-year (not quarter-on-quarter, not cumulative) · Indonesia`,
      basis: `The growth rate is ${(latest[1] - prevQ[1]).toFixed(2)} percentage points ${latest[1] >= prevQ[1] ? 'higher' : 'lower'} than in ${quarterLabel(prevQ[0])} (${fmtPct(prevQ[1])}), and ${(latest[1] - yearAgo[1]).toFixed(2)} percentage points against the same quarter a year earlier, ${quarterLabel(yearAgo[0])} (${fmtPct(yearAgo[1])}). These are differences between year-on-year growth rates, measured in percentage points — not a quarter-on-quarter growth rate.`,
    },
    points: [
      `One vintage only: every point comes from BPS release No. 111/11/Th. XXIX of 5 November 2026 — Q2–Q3 2026 from its Table 5 and chart, the earlier quarters from the same release's Figure 8 chart of GDP growth 2024–2026.`,
      `BPS revises earlier quarters in later releases. A longer chart stitched from many releases would mix vintages, so this page deliberately shows nine quarters from one release instead.`,
    ],
    chartTitle: 'GDP growth, Indonesia, Q3 2024 – Q3 2026 (% year-on-year)',
    chartSvg,
    chartValue: `Selected: ${quarterLabel(latest[0])}: ${fmtPct(latest[1])} yoy (latest). Tap, click or focus any bar for its value.`,
    chartNote: 'The orange bar is the latest quarter. All values as printed in the 5 November 2026 release; later releases may revise them.',
    tableTitle: 'Data table — GDP growth, year-on-year',
    tableHead: ['Quarter', 'Growth (% yoy)'],
    tableRows,
    csvName: 'nusaangka-gdp-growth-yoy.csv',
    csvHead: ['quarter', 'gdp_growth_percent_yoy', 'vintage'],
    csvRows: pts.map(([p, v]) => [p, v, 'BPS BRS No. 111/11/Th. XXIX, 2026-11-05']),
    meta: [
      ['Indicator', 'Gross Domestic Product (GDP) growth, year-on-year, percent.'],
      ['Definition', 'The change in the value of all goods and services produced in Indonesia compared with the same quarter a year earlier, at constant prices. Year-on-year is the headline basis BPS leads with; it is not the quarter-on-quarter rate.'],
      ['Vintage', GDP.vintage + '. Figures are as that release printed them and may be revised in later releases.'],
      ['Status', "As published; earlier quarters in the chart are the release's own chart values."],
      ['Publisher', 'BPS — Statistics Indonesia, quarterly GDP release (Berita Resmi Statistik).'],
    ],
    sources: GDP.sources,
  };
  return cfg;
}

export function render() { return indicatorPage(build()); }
export function mount() { mountIndicator(build); }
