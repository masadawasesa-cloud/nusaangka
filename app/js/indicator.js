// The shared indicator-page template. Every indicator page follows the
// order the editorial blueprint fixes: name and verified finding first, the
// latest value with its period and comparison basis, the main chart with
// its selected-value panel, the table (same data, with a CSV download),
// any breakdown, and only then the definitions and sources — kept on the
// page, next to the figures.
import { downloadCsv } from './csv.js';
import { wireValuePanel, watchBreakpoint } from './charts.js';

// cfg: {
//   topicLabel, topicRoute, title, finding,
//   latest: { value, meta, basis },
//   points: [html strings], chartTitle, chartSvg, chartNote, chartValue,
//   tableTitle, tableHead: [..], tableRows: [[..]..],
//   csvName, csvHead, csvRows,
//   extraHtml, meta: [[term, html]..], sources: [{title, url, release}]
// }
export function indicatorPage(cfg) {
  const sources = cfg.sources.map(s =>
    `<li>${s.title} — released ${s.release}. <a href="${s.url}" rel="noopener">bps.go.id</a></li>`).join('');
  return `
  <article>
    <p class="crumb"><a href="#/">Home</a> › <a href="#/${cfg.topicRoute}">${cfg.topicLabel}</a></p>
    <div class="ind-head">
      <h1>${cfg.title}</h1>
      <p class="finding">${cfg.finding}</p>
      <div class="latest">
        <span class="latest-value num">${cfg.latest.value}</span>
        <span class="latest-meta"><strong>${cfg.latest.meta}</strong><br>${cfg.latest.basis}</span>
      </div>
      ${cfg.points ? `<ul class="points">${cfg.points.map(p => `<li>${p}</li>`).join('')}</ul>` : ''}
    </div>

    <section class="card chart-box">
      <h2>${cfg.chartTitle}</h2>
      ${cfg.chartSub ? `<p class="chart-sub">${cfg.chartSub}</p>` : ''}
      <p class="chart-value" id="chart-value" aria-live="polite">${cfg.chartValue ?? ''}</p>
      <div id="chart-holder">${cfg.chartSvg}</div>
      <p class="chart-note">${cfg.chartNote}</p>
    </section>

    ${cfg.extraHtml ?? ''}

    <section class="card">
      <h2>${cfg.tableTitle}</h2>
      <p><button class="btn" id="csv-btn" type="button">Download this table as CSV</button></p>
      <div class="table-scroll">
        <table class="data">
          <caption>${cfg.tableTitle}</caption>
          <thead><tr>${cfg.tableHead.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead>
          <tbody>${cfg.tableRows.map(r => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
      </div>
    </section>

    <section class="card">
      <h2>About this indicator</h2>
      <dl class="meta-grid">
        ${cfg.meta.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}
        <dt>Sources</dt>
        <dd><ul class="src-list">${sources}</ul>
        Data snapshot taken 28 November 2026. The data period, the release date and the snapshot date are three different things — see <a href="#/sources">Sources &amp; glossary</a>.</dd>
      </dl>
    </section>
  </article>`;
}

// mount receives the page's build() function (not a pre-built cfg) so the
// chart can be rebuilt in the other width class when the viewport crosses
// the breakpoint (re-audit P1). The value panel is outside the chart
// holder, so its selected-point text survives the redraw untouched.
export function mountIndicator(build) {
  const cfg = typeof build === 'function' ? build() : build;
  document.getElementById('csv-btn')?.addEventListener('click', () =>
    downloadCsv(cfg.csvName, cfg.csvHead, cfg.csvRows));
  const holder = document.getElementById('chart-holder');
  wireValuePanel(document.getElementById('chart-value'), holder);
  if (typeof build === 'function' && holder) {
    watchBreakpoint(holder, () => { holder.innerHTML = build().chartSvg; });
  }
}
