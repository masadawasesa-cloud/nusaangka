// Employment — open unemployment rate (TPT), August series only. BPS runs
// Sakernas every February and August and the two rounds are seasonal, so
// this page compares August with August and never reads a Feb-to-Aug move
// as a trend.
import { UNEMPLOYMENT } from '../data/unemployment.js';
import { indicatorPage, mountIndicator } from './indicator.js';
import { lineChart } from './charts.js';
import { fmtPct } from './format.js';

const pts = UNEMPLOYMENT.points; // [year, value, sourceIndex]
const latest = pts[pts.length - 1];
const prev = pts[pts.length - 2];
const peak = pts.reduce((a, b) => (b[1] > a[1] ? b : a));
const isLowest = latest[1] === Math.min(...pts.map(p => p[1]));

function build() {
  const points = pts.map(([y, v]) => ({ x: Number(y), y: v, title: `August ${y}: ${fmtPct(v)}` }));
  const chartSvg = lineChart({
    points, yMin: 4, yMax: 7.5,
    yTicks: [4, 5, 6, 7], yFormat: v => fmtPct(v, 0),
    xTicks: pts.filter((_, i) => i % 2 === 0).map(([y]) => ({ x: Number(y), label: y })),
    xMin: 2014.6, xMax: 2026.4,
    label: 'Line chart of the open unemployment rate in Indonesia, August 2015 to August 2026',
  });
  const tableRows = [...pts].reverse().map(([y, v, s]) => [
    `August ${y}`, fmtPct(v), UNEMPLOYMENT.sources[s].release,
  ]);
  const cfg = {
    topicLabel: 'Employment', topicRoute: 'employment',
    title: 'Employment and unemployment',
    finding: `The open unemployment rate was <strong>${fmtPct(latest[1])} in August ${latest[0]}</strong>, against ${fmtPct(prev[1])} in August ${prev[0]}${isLowest ? ' — the lowest August reading in this series' : ''}.`,
    latest: {
      value: fmtPct(latest[1]),
      meta: `August ${latest[0]} · percent of the labour force · Indonesia`,
      basis: `${(prev[1] - latest[1]).toFixed(2)} percentage points ${latest[1] < prev[1] ? 'below' : 'above'} August ${prev[0]} — the same survey round a year earlier. February rounds are not mixed into this series.`,
    },
    points: [
      `The pandemic peak is clearly visible: <strong>${fmtPct(peak[1])} in August ${peak[0]}</strong>. The rate has fallen at every August reading since.`,
      `August-with-August is this page's house rule, not a law of statistics: Sakernas runs in February and August, the rounds differ seasonally, and only same-round comparisons are shown here.`,
      `One revision to note: BPS's current series puts August 2019 at 5.23%; the original November 2019 release printed 5.28%. This page follows the current series.`,
    ],
    chartTitle: 'Open unemployment rate (TPT), Indonesia, August 2015 – August 2026 (%)',
    chartSvg,
    chartNote: 'August rounds of the Sakernas labour force survey only. Hover any point for its exact value.',
    tableTitle: 'Data table — open unemployment rate, August series',
    tableHead: ['Survey round', 'Unemployment (% of labour force)', 'BPS release'],
    tableRows,
    csvName: 'nusaangka-unemployment-august.csv',
    csvHead: ['survey_round', 'unemployment_percent', 'bps_release_date'],
    csvRows: pts.map(([y, v, s]) => [`${y}-08`, v, UNEMPLOYMENT.sources[s].release]),
    meta: [
      ['Indicator', 'Open unemployment rate (Tingkat Pengangguran Terbuka, TPT), percent of the labour force.'],
      ['Definition', 'The share of the labour force (people aged 15 and over who work or are available for work) that is without work and seeking work, preparing a business, or otherwise available for work, as measured by Sakernas, the National Labour Force Survey.'],
      ['Coverage', 'National, August survey rounds, 2015–2026.'],
      ['Status', 'Final. Headline figure verified against BPS release No. 113/11/Th. XXIX, 5 November 2026.'],
      ['Publisher', 'BPS — Statistics Indonesia, labour force release (Berita Resmi Statistik).'],
    ],
    sources: UNEMPLOYMENT.sources,
  };
  return cfg;
}

export function render() { return indicatorPage(build()); }
export function mount() { mountIndicator(build()); }
