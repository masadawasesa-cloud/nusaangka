// Router: one static page, hash routes. Each route module is loaded with a
// literal dynamic import, so the dossier counts it as loaded later and the
// first load stays just this shell, the stylesheet and this file.
//
// Race guard (audit P1-5): every navigation takes a monotonically
// increasing token; after the awaited import, the page is rendered ONLY if
// its token is still the latest — a slow module can never overwrite a
// newer page while the hash already points elsewhere.
const ROUTES = {
  '': () => import('./page-home.js'),
  'inflation': () => import('./page-inflation.js'),
  'growth': () => import('./page-gdp.js'),
  'employment': () => import('./page-unemployment.js'),
  'poverty': () => import('./page-poverty.js'),
  'population': () => import('./page-population.js'),
  'regions': () => import('./page-regions.js'),
  'sources': () => import('./page-sources.js'),
};

const TITLES = {
  '': 'Indonesia in Numbers · NusaAngka',
  'inflation': 'Prices and inflation · NusaAngka',
  'growth': 'Economic growth · NusaAngka',
  'employment': 'Employment and unemployment · NusaAngka',
  'poverty': 'Poverty · NusaAngka',
  'population': 'Population · NusaAngka',
  'regions': 'Regions and provinces · NusaAngka',
  'sources': 'Sources & glossary · NusaAngka',
};

const view = document.getElementById('view');
const navLinks = [...document.querySelectorAll('#main-nav a')];
let navToken = 0;

async function show() {
  const token = ++navToken;
  // A route may carry a query (e.g. #/sources?focus=src-gdp, used by the
  // home cards' Source links): the route name ends at '/' or '?'.
  const route = location.hash.replace(/^#\//, '').split(/[/?]/)[0];
  // When a focus target is requested, the target page's mount() scrolls it
  // into view; the usual scroll-to-top must not override that.
  const hasFocusTarget = /[?&]focus=/.test(location.hash);
  navLinks.forEach(a => {
    const active = a.dataset.route === route && route in ROUTES;
    a.classList.toggle('active', active);
    if (active) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  const load = ROUTES[route];
  if (!load) {
    document.title = 'Page not found · NusaAngka';
    view.innerHTML = `
    <article>
      <h1>Page not found</h1>
      <p class="finding">There is no page at this address in NusaAngka. The link may be mistyped, or the page may have moved.</p>
      <p><a href="#/">← Back to Home</a> · <a href="#/sources">Sources &amp; glossary</a></p>
    </article>`;
    view.focus({ preventScroll: true });
    if (!hasFocusTarget) window.scrollTo(0, 0);
    return;
  }
  document.title = TITLES[route];
  try {
    const page = await load();
    if (token !== navToken) return; // a newer navigation superseded this one
    view.innerHTML = page.render();
    page.mount?.();
  } catch (err) {
    if (token !== navToken) return;
    view.innerHTML = `<p class="loading">This page failed to load (${err.message}). Please reload.</p>`;
    return;
  }
  view.focus({ preventScroll: true });
  if (!hasFocusTarget) window.scrollTo(0, 0);
}

window.addEventListener('hashchange', show);
show();
