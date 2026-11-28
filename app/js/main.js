// Router: one static page, hash routes. Each route module is loaded with a
// literal dynamic import, so the dossier counts it as loaded later and the
// first load stays just this shell, the stylesheet and this file.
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

const view = document.getElementById('view');
const navLinks = [...document.querySelectorAll('#main-nav a')];

async function show() {
  const route = location.hash.replace(/^#\//, '').split('/')[0];
  navLinks.forEach(a => a.classList.toggle('active', a.dataset.route === route));
  const load = ROUTES[route];
  if (!load) {
    view.innerHTML = '<p class="loading">That page is not part of this build yet.</p>';
    return;
  }
  try {
    const page = await load();
    view.innerHTML = page.render();
    page.mount?.();
  } catch (err) {
    view.innerHTML = `<p class="loading">This page failed to load (${err.message}). Please reload.</p>`;
    return;
  }
  view.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', show);
show();
