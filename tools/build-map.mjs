// Build-time map builder: decodes the denyherianto 38-province TopoJSON
// (data (c) contributors, CC BY 4.0) into ready-to-draw SVG path strings.
// Two documented changes are applied, as the CC BY terms require us to state:
//   1. Each geometry is keyed by the site's stable internal province_id
//      (a slug), joined by province NAME from the TopoJSON properties
//      (the file's own KODE_PROV values collide for the new Papuan
//      provinces: 91/91/91/92, so they cannot be used as keys). The
//      official BPS codes are a separate crosswalk column in the data
//      (bpsCode, from Keputusan Kepala BPS No. 750 Tahun 2025) — they are
//      NOT the map keys, so a future code-namespace change never touches
//      the geometry.
//   2. Coordinates are projected (equirectangular) and rounded to 0.1 px.
// Run with: node tools/build-map.mjs /path/to/indonesia-38-provinces.topo.json
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const topo = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const obj = topo.objects[Object.keys(topo.objects)[0]];
const [sx, sy] = topo.transform.scale;
const [tx, ty] = topo.transform.translate;

// Decode delta-encoded arcs into absolute lon/lat polylines.
const arcs = topo.arcs.map(arc => {
  let x = 0, y = 0;
  return arc.map(([dx, dy]) => {
    x += dx; y += dy;
    return [x * sx + tx, y * sy + ty];
  });
});
function arcLine(idx) {
  const line = arcs[idx < 0 ? ~idx : idx];
  return idx < 0 ? [...line].reverse() : line;
}
function ringPath(ring) {
  const pts = [];
  for (const idx of ring) {
    const line = arcLine(idx);
    pts.push(...(pts.length ? line.slice(1) : line));
  }
  return pts;
}
function geometryPolygons(g) {
  if (g.type === 'Polygon') return [g.arcs];
  if (g.type === 'MultiPolygon') return g.arcs;
  return [];
}

// Name (as spelled in the TopoJSON) -> province_id, the site's stable
// internal join key (slug). This is deliberately NOT a BPS or Kemendagri
// code: those namespaces live in the data crosswalk (tools/convert-data.mjs)
// and can change without touching the map.
const CODE_BY_NAME = {
  'Aceh': 'aceh', 'Sumatera Utara': 'sumatera-utara', 'Sumatera Barat': 'sumatera-barat',
  'Riau': 'riau', 'Jambi': 'jambi', 'Sumatera Selatan': 'sumatera-selatan',
  'Bengkulu': 'bengkulu', 'Lampung': 'lampung',
  'Kepulauan Bangka Belitung': 'kepulauan-bangka-belitung',
  'Kepulauan Riau': 'kepulauan-riau', 'DKI Jakarta': 'dki-jakarta',
  'Jawa Barat': 'jawa-barat', 'Jawa Tengah': 'jawa-tengah',
  'Daerah Istimewa Yogyakarta': 'di-yogyakarta', 'Jawa Timur': 'jawa-timur',
  'Banten': 'banten', 'Bali': 'bali', 'Nusa Tenggara Barat': 'nusa-tenggara-barat',
  'Nusa Tenggara Timur': 'nusa-tenggara-timur', 'Kalimantan Barat': 'kalimantan-barat',
  'Kalimantan Tengah': 'kalimantan-tengah', 'Kalimantan Selatan': 'kalimantan-selatan',
  'Kalimantan Timur': 'kalimantan-timur', 'Kalimantan Utara': 'kalimantan-utara',
  'Sulawesi Utara': 'sulawesi-utara', 'Sulawesi Tengah': 'sulawesi-tengah',
  'Sulawesi Selatan': 'sulawesi-selatan', 'Sulawesi Tenggara': 'sulawesi-tenggara',
  'Gorontalo': 'gorontalo', 'Sulawesi Barat': 'sulawesi-barat',
  'Maluku': 'maluku', 'Maluku Utara': 'maluku-utara', 'Papua': 'papua',
  'Papua Barat': 'papua-barat', 'Papua Selatan': 'papua-selatan',
  'Papua Tengah': 'papua-tengah', 'Papua Pegunungan': 'papua-pegunungan',
  'Papua Barat Daya': 'papua-barat-daya',
};

// Project into a 1000 x 380 viewBox, fitting the archipelago's bounds.
const W = 1000, H = 380;
const all = obj.geometries.flatMap(g => geometryPolygons(g).flatMap(p => p.flatMap(ringPath)));
const lonMin = Math.min(...all.map(p => p[0])), lonMax = Math.max(...all.map(p => p[0]));
const latMin = Math.min(...all.map(p => p[1])), latMax = Math.max(...all.map(p => p[1]));
const k = Math.min(W / (lonMax - lonMin), H / (latMax - latMin));
const ox = (W - k * (lonMax - lonMin)) / 2, oy = (H - k * (latMax - latMin)) / 2;
const px = ([lon, lat]) => [ox + k * (lon - lonMin), oy + k * (latMax - lat)];

const out = {};
for (const g of obj.geometries) {
  const name = g.properties.PROVINSI;
  const code = CODE_BY_NAME[name];
  if (!code) throw new Error('no province_id mapped for ' + name);
  const d = geometryPolygons(g).map(poly =>
    poly.map(ring => {
      const pts = ringPath(ring).map(px);
      return 'M' + pts.map(([x, y]) => x.toFixed(1) + ',' + y.toFixed(1)).join('L') + 'Z';
    }).join('')
  ).join('');
  out[code] = d;
}
if (Object.keys(out).length !== 38) throw new Error('expected 38 province paths');

const body = `// Province boundaries as SVG paths (viewBox 0 0 ${W} ${H}), keyed by province_id
// (the site's stable internal slug, joined by province name). BPS codes are a
// separate data crosswalk (Keputusan Kepala BPS No. 750 Tahun 2025), not map keys.
// Geometry: "Indonesia GeoJSON & TopoJSON Maps (38 Provinces)" by Deny Herianto
// and contributors, data licensed CC BY 4.0 (see Sources page). Changes made:
// geometries keyed by province_id by name (the source file's own codes collide
// for the new Papuan provinces) and coordinates projected and rounded for the web.
// Generated by tools/build-map.mjs — do not edit by hand.
export const MAP_VIEWBOX = '0 0 ${W} ${H}';
export const PROVINCE_PATHS = ${JSON.stringify(out, null, 1)};
`;
const dest = join(here, '..', 'app', 'data', 'provinces-geo.js');
writeFileSync(dest, body);
console.log('wrote', dest, body.length, 'bytes; bounds lon', lonMin.toFixed(2), lonMax.toFixed(2), 'lat', latMin.toFixed(2), latMax.toFixed(2));
