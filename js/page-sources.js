// Sources and glossary — where every dataset on this site came from, with
// the three dates that must not be confused (the period the data describes,
// the date BPS published it, and the date this site took its snapshot),
// plus the working rules the site holds itself to and a plain glossary.
export function render() {
  return `
  <article>
    <p class="crumb"><a href="#/">Home</a> › <a href="#/sources">Sources</a></p>
    <div class="ind-head">
      <h1>Sources &amp; glossary</h1>
      <p class="finding">Every figure on NusaAngka was taken from a BPS document that was opened and read — a press release (Berita Resmi Statistik), a statistical table, or a publication PDF. Nothing is interpolated, estimated by this site, or stitched together across releases.</p>
    </div>

    <section class="card">
      <h2>The datasets, and their three dates</h2>
      <p>The <strong>data period</strong> is what a figure describes. The <strong>release date</strong> is when BPS published it — often months later. The <strong>snapshot date</strong> is when this site copied it: <strong>28 November 2026</strong> for everything below. A figure described as "March 2026" was published on 5 August 2026 and copied on 28 November 2026; all three dates are true at once, about different things.</p>
      <div class="table-scroll">
        <table class="data">
          <thead><tr><th>Dataset</th><th>Data period</th><th>BPS release</th><th>Publisher document</th></tr></thead>
          <tbody>
            <tr><td>Consumer price inflation (yoy)</td><td>Dec 2020 – Oct 2026</td><td>Monthly; latest 2 Nov 2026</td><td>Monthly CPI press releases; Dec 2022 release, Table 2; series charts of the Jan 2025 and Jan 2026 releases</td></tr>
            <tr><td>GDP growth (yoy)</td><td>Q3 2024 – Q3 2026</td><td>5 Nov 2026</td><td>Press release No. 111/11/Th. XXIX — Table 5 and Figure 8 (one vintage)</td></tr>
            <tr><td>Open unemployment (TPT)</td><td>August 2015 – 2026</td><td>Yearly; latest 5 Nov 2026</td><td>Press release No. 113/11/Th. XXIX (2026) and the BPS provincial unemployment statistical table (series)</td></tr>
            <tr><td>Poverty, national</td><td>March 2015 – 2026</td><td>5 Aug 2026</td><td>Poverty profile release No. 80/08/Th. XXIX, Figure 1 and Table 1</td></tr>
            <tr><td>Poverty by province</td><td>March 2026</td><td>5 Aug 2026</td><td>Provincial poverty profile (Bengkulu release No. 51/08/17/Th. XXVIII), Table 8 — the national table printed in each provincial release</td></tr>
            <tr><td>GRDP per capita by province</td><td>2025 (series 2021–2025)</td><td>2026 (Vol. 19)</td><td><em>GRDP of Provinces by Industry 2021–2025</em>, Table 3 — 2025 marked "very preliminary"</td></tr>
            <tr><td>Population projection &amp; pyramid</td><td>2020 – 2050</td><td>16 May 2023</td><td><em>Indonesia Population Projection 2020–2050</em>, BPS–Bappenas, No. 04100.2304, Appendix 1</td></tr>
            <tr><td>Province boundaries (map)</td><td>38 provinces, 2022 boundaries</td><td>2025 (repository)</td><td>"Indonesia GeoJSON &amp; TopoJSON Maps (38 Provinces)", Deny Herianto and contributors, CC BY 4.0 — see below</td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="card">
      <h2>Rules this site holds itself to</h2>
      <ul class="points">
        <li><strong>One vintage per series.</strong> BPS revises figures in later releases. A series here never mixes vintages silently — the GDP page, for example, shows only the nine quarters printed in a single release.</li>
        <li><strong>Published rates, not recomputed ones.</strong> The inflation chart plots the year-on-year rates BPS published. It never derives rates from index levels across the January 2024 base-year change (2018=100 → 2022=100; 90 cities → 150 regencies/cities).</li>
        <li><strong>Comparability is per series.</strong> Each regional series has its own boundary version and first comparable period. Pre-2022 figures for the combined Papua are never spliced onto the provinces created in 2022 — but an official back-series recalculated on consistent boundaries would be considered on its merits.</li>
        <li><strong>Like compared with like.</strong> Unemployment compares August with August; poverty is a March series; growth is year-on-year, never quietly quarter-on-quarter.</li>
        <li><strong>Missing is not zero.</strong> A province or period with no verified figure is shown as no data, or not offered at all.</li>
        <li><strong>Status travels with the figure.</strong> "Projection", "very preliminary" and similar labels from the source are kept wherever the figure appears.</li>
      </ul>
    </section>

    <section class="card">
      <h2>Map geometry — attribution and honesty note</h2>
      <p>The province boundaries are the work of Deny Herianto and contributors ("Indonesia GeoJSON &amp; TopoJSON Maps (38 Provinces)"), used under the <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener">Creative Commons Attribution 4.0</a> licence; the code of that repository is MIT. Changes made for this site, as the licence asks us to state: official BPS province codes were assigned by province name, because the file's own codes collide for the four Papuan provinces created in 2022 (they read 91/91/91/92 there; BPS codes are 93/94/95/96), and the coordinates were projected (equirectangular) and rounded to draw the web map.</p>
      <p>One gap is recorded plainly: the repository's licence file points to a source document for the boundary geometry that is not in the repository, so the upstream origin of the boundaries is not stated anywhere we could verify. The geometry is used because it is the best-licensed 38-province file available, and this note stays with it.</p>
    </section>

    <section class="card">
      <h2>Glossary</h2>
      <dl class="meta-grid">
        <dt>BPS</dt><dd>Statistics Indonesia (Badan Pusat Statistik), the national statistics office. A BRS (Berita Resmi Statistik) is its official press release.</dd>
        <dt>Year-on-year (yoy)</dt><dd>Change compared with the same period one year earlier — October 2026 against October 2025, Q3 2026 against Q3 2025.</dd>
        <dt>Percentage point</dt><dd>The arithmetic difference between two percentages: 3.28% → 3.23% is a fall of 0.05 percentage points (not "0.05 percent").</dd>
        <dt>CPI (IHK)</dt><dd>Consumer Price Index: the cost of a fixed basket of household goods and services. Its year-on-year change is the headline inflation rate.</dd>
        <dt>GDP (PDB) / GRDP (PDRB)</dt><dd>Gross Domestic (Regional) Product: the value of production in the country (or a province). "At current prices" (ADHB) values it in the prices of the day; growth rates are measured at constant prices.</dd>
        <dt>TPT</dt><dd>Open unemployment rate: the share of the labour force without work and seeking or available for it, from Sakernas, the National Labour Force Survey (February and August rounds).</dd>
        <dt>Poverty line</dt><dd>Garis Kemiskinan: the minimum monthly spending per person for basic food and non-food needs, recalculated by BPS for every period. Below it, a person counts as poor in the national measure.</dd>
        <dt>Projection</dt><dd>A modelled estimate of a future (or smoothed past) population from a census base and assumed fertility, mortality and migration. Not a count.</dd>
        <dt>Vintage</dt><dd>The state of a series as one particular release printed it. Later releases revise; a vintage label tells you which state you are looking at.</dd>
      </dl>
    </section>
  </article>`;
}
