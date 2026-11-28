// Sources and glossary — where every dataset on this site came from, with
// the three dates that must not be confused (the period the data describes,
// the date BPS published it, and the date this site took its snapshot),
// plus the working rules the site holds itself to and a plain glossary.
import { INFLATION } from '../data/inflation.js';
import { GDP } from '../data/gdp.js';
import { UNEMPLOYMENT } from '../data/unemployment.js';
import { POVERTY } from '../data/poverty.js';
import { PROVINCES } from '../data/provinces.js';
import { POPULATION } from '../data/population.js';

const docLink = (s, text) => `<a href="${s.url}" rel="noopener">${text}</a>`;

export function render() {
  const infLatest = INFLATION.sources[INFLATION.sources.length - 1];
  const tptLatest = UNEMPLOYMENT.sources[UNEMPLOYMENT.sources.length - 1];
  return `
  <article>
    <p class="crumb"><a href="#/">Home</a> › <a href="#/sources">Sources</a></p>
    <div class="ind-head">
      <h1>Sources &amp; glossary</h1>
      <p class="finding">Every figure on NusaAngka was taken from a BPS document that was opened and read — a press release (Berita Resmi Statistik), a statistical table, or a publication PDF. Nothing is interpolated or estimated by this site. Each series below records its source documents, its method changes and its revisions; where a series draws on more than one document, that is stated, not smoothed over.</p>
    </div>

    <section class="card">
      <h2>The datasets, and their three dates</h2>
      <p>The <strong>data period</strong> is what a figure describes. The <strong>release date</strong> is when BPS published it — often months later. The <strong>snapshot date</strong> is when this site copied it: <strong>28 November 2026</strong> for everything below. A figure described as "March 2026" was published on 5 August 2026 and copied on 28 November 2026; all three dates are true at once, about different things. Every row links to its publisher document.</p>
      <div class="table-scroll">
        <table class="data">
          <caption>Datasets used on this site, with data period, BPS release and publisher document</caption>
          <thead><tr><th scope="col">Dataset</th><th scope="col">Data period</th><th scope="col">BPS release</th><th scope="col">Publisher document</th></tr></thead>
          <tbody>
            <tr id="src-inflation"><td>Consumer price inflation (yoy)</td><td>Dec 2020 – Oct 2026</td><td>Monthly; latest 2 Nov 2026</td><td>${docLink(infLatest, 'Monthly CPI press releases')} (latest); Dec 2022 release, Table 2; series charts of the Jan 2025 and Jan 2026 releases — full list on the Prices page</td></tr>
            <tr id="src-gdp"><td>GDP growth (yoy)</td><td>Q3 2024 – Q3 2026</td><td>5 Nov 2026</td><td>${docLink(GDP.sources[0], 'Press release No. 111/11/Th. XXIX')} — Table 5 and Figure 8 (one vintage)</td></tr>
            <tr id="src-unemployment"><td>Open unemployment (TPT)</td><td>August 2015 – 2026</td><td>Yearly; latest 5 Nov 2026</td><td>${docLink(tptLatest, 'Press release No. 113/11/Th. XXIX (2026)')} and the ${docLink(UNEMPLOYMENT.sources[0], 'BPS provincial unemployment statistical table')} (series) — full list on the Employment page</td></tr>
            <tr id="src-poverty"><td>Poverty, national</td><td>March 2015 – 2026</td><td>5 Aug 2026</td><td>${docLink(POVERTY.sources[0], 'Poverty profile release No. 80/08/Th. XXIX')}, Figure 1 and Table 1</td></tr>
            <tr id="src-provinces"><td>Poverty by province</td><td>March 2026</td><td>5 Aug 2026</td><td>${docLink(PROVINCES.poverty.sources[0], 'Provincial poverty profile (Bengkulu release No. 51/08/17/Th. XXVIII)')}, Table 8 — the national table printed in each provincial release</td></tr>
            <tr id="src-grdp"><td>GRDP per capita by province</td><td>2025 (series 2021–2025)</td><td>2026 (Vol. 19)</td><td>${docLink(PROVINCES.grdp.sources[0], '<em>GRDP of Provinces by Industry 2021–2025</em>')}, Table 3 — 2025 marked "very preliminary"</td></tr>
            <tr id="src-population"><td>Population projection &amp; pyramid</td><td>2020 – 2050</td><td>16 May 2023</td><td>${docLink(POPULATION.source, '<em>Indonesia Population Projection 2020–2050</em>')}, BPS–Bappenas, No. 04100.2304, Appendix 1</td></tr>
            <tr><td>Province boundaries (map)</td><td>38 provinces, 2022 boundaries</td><td>2025 (repository)</td><td><a href="https://github.com/denyherianto/indonesia-geojson-topojson-maps-with-38-provinces" rel="noopener">"Indonesia GeoJSON &amp; TopoJSON Maps (38 Provinces)"</a>, Deny Herianto and contributors, CC BY 4.0 — see below</td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="card">
      <h2>Rules this site holds itself to</h2>
      <ul class="points">
        <li><strong>Every series documents itself.</strong> Each series records the documents it came from, any method change inside it, and any revision BPS has published. Some series legitimately draw on several documents — inflation is compiled from the monthly releases and series charts listed on its page, and unemployment from the annual releases plus the BPS statistical table, with mixed vintages stated where they occur (only its 2024–2026 figures form a single vintage). GDP growth is the exception that proves the rule: it uses one release vintage only, because BPS revises past quarters.</li>
        <li><strong>Published rates, not recomputed ones.</strong> The inflation chart plots the year-on-year rates BPS published. It never derives rates from index levels across the January 2024 base-year change (2018=100 → 2022=100; 90 cities → 150 regencies/cities). The same discipline applies to changes: where the change BPS publishes differs from a subtraction of the rounded rates (unemployment: −0.09 points for August 2026), the site shows the published change, not the subtraction.</li>
        <li><strong>Comparability is per series.</strong> Each regional series has its own boundary version and first comparable period. Pre-2022 figures for the combined Papua are never spliced onto the provinces created in 2022 — but an official back-series recalculated on consistent boundaries would be considered on its merits.</li>
        <li><strong>Province codes.</strong> Province codes follow the BPS statistical working-area codes (Keputusan Kepala BPS No. 750 Tahun 2025). They differ from the Kemendagri administrative codes for the six Papuan provinces; both are carried in the Regions CSV, alongside the stable province_id used to join data and map.</li>
        <li><strong>Like compared with like.</strong> Unemployment compares August with August; poverty is a March series; growth is year-on-year, never quietly quarter-on-quarter.</li>
        <li><strong>Missing is not zero.</strong> A province or period with no verified figure is shown as no data, or not offered at all.</li>
        <li><strong>Status travels with the figure.</strong> "Projection", "very preliminary" and similar labels from the source are kept wherever the figure appears.</li>
      </ul>
    </section>

    <section class="card">
      <h2>Map geometry — attribution and honesty note</h2>
      <p>The province boundaries are the work of Deny Herianto and contributors ("Indonesia GeoJSON &amp; TopoJSON Maps (38 Provinces)"), used under the <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener">Creative Commons Attribution 4.0</a> licence; the code of that repository is MIT. Changes made for this site, as the licence asks us to state: geometries are keyed by the site's stable province_id, joined by province name, because the file's own codes collide for the Papuan provinces created in 2022 (they read 91/91/91/92 there), and the coordinates were projected (equirectangular) and rounded to draw the web map. The BPS codes shown with the data are a separate crosswalk (Keputusan Kepala BPS No. 750 Tahun 2025), not the map keys.</p>
      <p>One gap is recorded plainly: the repository's licence file points to a source document for the boundary geometry that is not in the repository, so the upstream origin of the boundaries is not stated anywhere we could verify. The geometry is used because it is the best-licensed 38-province file available, and this note stays with it.</p>
    </section>

    <section class="card">
      <h2>Glossary</h2>
      <dl class="meta-grid">
        <dt>BPS</dt><dd>Statistics Indonesia (Badan Pusat Statistik), the national statistics office. A BRS (Berita Resmi Statistik) is its official press release.</dd>
        <dt>Year-on-year (yoy)</dt><dd>Change compared with the same period one year earlier — October 2026 against October 2025, Q3 2026 against Q3 2025.</dd>
        <dt>Percentage point</dt><dd>The arithmetic difference between two percentages: 3.28% → 3.23% is a fall of 0.05 percentage points (not "0.05 percent").</dd>
        <dt>CPI (IHK)</dt><dd>Consumer Price Index: the cost of a fixed basket of household goods and services. Its year-on-year change is the headline inflation rate.</dd>
        <dt>GDP (PDB) / GRDP (PDRB)</dt><dd>Gross Domestic (Regional) Product: the value of production in the country (or a province). "At current prices" (ADHB) values it in the prices of the day; growth rates are measured at constant prices. GRDP <em>per capita</em> is that output divided by the population — output per person, <strong>not</strong> average income and not take-home pay.</dd>
        <dt>TPT</dt><dd>Open unemployment rate, from Sakernas, the National Labour Force Survey (February and August rounds). Unemployment covers residents aged 15 and over who, in the reference week, did not work but were seeking work; preparing a new business; already accepted for a job or ready to start a business but had not yet begun; or felt it impossible to obtain work (discouraged). TPT is that group's share of the labour force.</dd>
        <dt>Poverty line</dt><dd>Garis Kemiskinan: the minimum monthly spending per person for basic food and non-food needs, recalculated by BPS for every period. Below it, a person counts as poor in the national measure.</dd>
        <dt>Projection</dt><dd>A modelled estimate of a future (or smoothed past) population from a census base and assumed fertility, mortality and migration. Not a count.</dd>
        <dt>Vintage</dt><dd>The state of a series as one particular release printed it. Later releases revise; a vintage label tells you which state you are looking at.</dd>
      </dl>
    </section>
  </article>`;
}

// Home cards link here as #/sources?focus=src-<dataset> (re-audit P2):
// scroll the requested dataset's row into view. The router skips its
// scroll-to-top when a focus target is present.
export function mount() {
  const m = location.hash.match(/[?&]focus=([\w-]+)/);
  if (!m) return;
  const row = document.getElementById(m[1]);
  if (row) requestAnimationFrame(() => row.scrollIntoView({ block: 'start' }));
}
