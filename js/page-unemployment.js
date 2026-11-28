// Employment — open unemployment rate (TPT), August series only. BPS runs
// Sakernas every February and August and the two rounds are seasonal, so
// this page compares August with August and never reads a Feb-to-Aug move
// as a trend.
//
// Provenance (decision 09): each point carries its own sourceReleaseDate.
// Rows taken from the BPS statistical table have no per-row release date
// and say so (UNKNOWN, shown as —); the 2024–2026 triangle is anchored to
// the single 2026 vintage (BRS No. 113/11/Th. XXIX). The headline change is
// the change BPS published (0.09 points), never a subtraction of the
// rounded rates printed here (which would give 0.10). The release itself
// only notes that such differences arise from rounding; it does not state
// how the published change was computed, so neither does this page.
import { UNEMPLOYMENT } from '../data/unemployment.js';
import { indicatorPage, mountIndicator } from './indicator.js';
import { lineChart } from './charts.js';
import { fmtPct } from './format.js';

const pts = UNEMPLOYMENT.points; // [{period: 'YYYY-08', value, sourceIndex, sourceReleaseDate}]
const latest = pts[pts.length - 1];
const prev = pts[pts.length - 2];
const peak = pts.reduce((a, b) => (b.value > a.value ? b : a));
const isLowest = latest.value === Math.min(...pts.map(p => p.value));
const yearOf = p => p.period.slice(0, 4);

function build() {
  const points = pts.map(p => ({ x: Number(yearOf(p)), y: p.value, title: `August ${yearOf(p)}: ${fmtPct(p.value)}` }));
  const chartSvg = lineChart({
    points, yMin: 4, yMax: 7.5,
    yTicks: [4, 5, 6, 7], yFormat: v => fmtPct(v, 0),
    xTicks: pts.filter((_, i) => i % 2 === 0).map(p => ({ x: Number(yearOf(p)), label: yearOf(p) })),
    xMin: 2014.6, xMax: 2026.4,
    label: 'Line chart of the open unemployment rate in Indonesia, August 2015 to August 2026',
  });
  const tableRows = [...pts].reverse().map(p => [
    `August ${yearOf(p)}`, fmtPct(p.value),
    p.sourceReleaseDate === 'UNKNOWN' ? '—' : p.sourceReleaseDate,
  ]);
  const cfg = {
    topicLabel: 'Employment', topicRoute: 'employment',
    title: 'Employment and unemployment',
    finding: `The open unemployment rate was <strong>${fmtPct(latest.value)} in August ${yearOf(latest)}</strong>, against ${fmtPct(prev.value)} in August ${yearOf(prev)} — down 0.09 percentage points on August 2025, as stated in the August 2026 release${isLowest ? '; the lowest August reading in this series' : ''}.`,
    latest: {
      value: fmtPct(latest.value),
      meta: `August ${yearOf(latest)} · percent of the labour force · Indonesia`,
      basis: `BPS states a fall of 0.09 percentage points; the published change differs from subtraction of the displayed rounded rates (${fmtPct(prev.value)} and ${fmtPct(latest.value)} subtract to 0.10). Comparison is with the same survey round a year earlier; February rounds are not mixed into this series.`,
    },
    points: [
      `The pandemic peak is clearly visible: <strong>${fmtPct(peak.value)} in August ${yearOf(peak)}</strong>. The rate has fallen at every August reading since.`,
      `August-with-August is this page's house rule, not a law of statistics: Sakernas runs in February and August, the rounds differ seasonally, and only same-round comparisons are shown here.`,
      `One revision to note: BPS's current series puts August 2019 at 5.23%; the original November 2019 release printed 5.28%. This page follows the current series.`,
      `Vintages, stated plainly: the 2015–2023 rows are a mixed vintage (the running BPS statistical table plus the annual releases, as harvested); only 2024–2026 form a single vintage, re-anchored to the August 2026 release, which prints all three years.`,
    ],
    chartTitle: 'Open unemployment rate (TPT), Indonesia, August 2015 – August 2026 (%)',
    chartSvg,
    chartValue: `Selected: August ${yearOf(latest)}: ${fmtPct(latest.value)} (latest). Tap, click or focus any point for its value.`,
    chartNote: 'August rounds of the Sakernas labour force survey only. In the table, "—" in the Source release date column means the figure was taken from the BPS statistical table, which carries no per-row release date.',
    tableTitle: 'Data table — open unemployment rate, August series',
    tableHead: ['Survey round', 'Unemployment (% of labour force)', 'Source release date'],
    tableRows,
    csvName: 'nusaangka-unemployment-august.csv',
    csvHead: ['survey_round', 'observation_period', 'unemployment_percent', 'source_release_date', 'retrieved_at'],
    csvRows: pts.map(p => [p.period, p.period, p.value, p.sourceReleaseDate, UNEMPLOYMENT.retrievedAt]),
    meta: [
      ['Indicator', 'Open unemployment rate (Tingkat Pengangguran Terbuka, TPT), percent of the labour force.'],
      ['Definition', 'Unemployment covers residents aged 15 and over who, in the reference week, did not work but were seeking work; preparing a new business; already accepted for a job or ready to start a business but had not yet begun; or felt it impossible to obtain work (discouraged). The open unemployment rate (TPT) is that group\'s share of the labour force — BPS\'s indicator of labour not absorbed by the labour market, i.e. underutilised labour supply. (Sakernas definition, as printed in the August 2026 release.)'],
      ['Coverage', 'National, August survey rounds, 2015–2026.'],
      ['Status', 'Final. Headline figure verified against BPS release No. 113/11/Th. XXIX, 5 November 2026. The published change against August 2025 is −0.09 percentage points, as stated in that release.'],
      ['Publisher', 'BPS — Statistics Indonesia, labour force release (Berita Resmi Statistik).'],
    ],
    sources: UNEMPLOYMENT.sources.map(s => ({
      ...s,
      release: s.release === 'UNKNOWN' ? 'BPS statistical table (no per-row release date)' : s.release,
    })),
  };
  return cfg;
}

export function render() { return indicatorPage(build()); }
export function mount() { mountIndicator(build); }
