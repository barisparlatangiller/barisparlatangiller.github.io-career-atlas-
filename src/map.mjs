// Builds the career atlas as an inline SVG at build time (no map tiles, no API keys).
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { geoConicConformal, geoPath } from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import { presimplify, simplify, quantile } from 'topojson-simplify';

const require = createRequire(import.meta.url);
const raw = JSON.parse(fs.readFileSync(require.resolve('world-atlas/countries-50m.json'), 'utf8'));
// light simplification: keeps coastlines readable at the Germany / Aegean zoom, keeps ~60 % of the vertices
const pre = presimplify(raw);
const world = simplify(pre, quantile(pre, 0.6));

export const W = 1600, H = 1100;
const proj = geoConicConformal().parallels([35, 55]).rotate([-24, 0]).center([0, 40]);
proj.fitExtent([[40, 40], [W - 40, H - 40]], { type: 'MultiPoint', coordinates: [[-4, 56], [59, 21], [-4, 21], [59, 56]] });
proj.clipExtent([[-60, -60], [W + 60, H + 60]]);
const path = geoPath(proj).digits(1);
const P = ([lat, lon]) => proj([lon, lat]).map(v => Math.round(v * 10) / 10);

// ISO 3166-1 numeric codes
const PRACTICE = new Set(['276', '792']);                       // Germany, Türkiye (base + practice)
const ASP = new Set(['031', '512', '682', '634', '268']);        // Azerbaijan, Oman, Saudi Arabia, Qatar, Georgia
const COMP = new Set(['724', '826']);                           // Spain, United Kingdom (competition / analysis sites)

export function regionBoxes() {
  const box = (w, s, e, n) => {
    const pts = [[w, s], [e, s], [w, n], [e, n], [(w + e) / 2, n], [(w + e) / 2, s]].map(([lo, la]) => proj([lo, la]));
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const x0 = Math.min(...xs), y0 = Math.min(...ys), x1 = Math.max(...xs), y1 = Math.max(...ys);
    // keep the map aspect ratio
    let w2 = x1 - x0, h2 = y1 - y0; const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    if (w2 / h2 > W / H) h2 = w2 * H / W; else w2 = h2 * W / H;
    return [cx - w2 / 2, cy - h2 / 2, w2, h2].map(v => Math.round(v));
  };
  return {
    all: [0, 0, W, H],
    germany: box(5.2, 47.0, 15.6, 55.2),
    turkiye: box(25.6, 35.6, 45.2, 42.4),
    izmir: box(25.8, 36.3, 30.4, 39.7),
    east: box(38.0, 20.0, 60.5, 44.0),
  };
}

const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** markers: [{layer, id, coords, title:{en,de}, sub:{en,de}, href?}] */
export function atlasSVG(markers, { idPrefix = 'a' } = {}) {
  const countries = feature(world, world.objects.countries).features;
  const borders = mesh(world, world.objects.countries, (a, b) => a !== b);
  let s = `<svg class="atlas" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="${idPrefix}-t ${idPrefix}-d">`;
  s += `<title id="${idPrefix}-t">Career atlas</title><desc id="${idPrefix}-d">Map of Europe and the Middle East. Countries of professional practice are shaded; dots mark workplaces, consulting engagements, projects and #30DayMapChallenge maps. The same places are listed as text below the map.</desc>`;
  s += `<rect class="sea" x="-2000" y="-2000" width="${W + 4000}" height="${H + 4000}"/>`;
  s += '<g class="countries">';
  for (const c of countries) {
    const d = path(c); if (!d) continue;
    const cls = PRACTICE.has(c.id) ? 'c-practice' : ASP.has(c.id) ? 'c-asp' : COMP.has(c.id) ? 'c-comp' : 'c-other';
    s += `<path class="${cls}" d="${d}"/>`;
  }
  s += `</g><path class="borders" d="${path(borders)}"/>`;
  // de-overlap markers that sit on the same pixel
  const seen = new Map();
  const order = ['dmc', 'dc', 'gi', 'pp', 'consult', 'career'];
  const sorted = [...markers].sort((a, b) => order.indexOf(a.layer) - order.indexOf(b.layer));
  for (const layer of order) {
    s += `<g class="layer L-${layer}" data-layer="${layer}">`;
    for (const m of sorted.filter(m => m.layer === layer && m.coords)) {
      const [bx, by] = P(m.coords);
      const key = `${Math.round(bx / 3)},${Math.round(by / 3)}`;
      const n = seen.get(key) || 0; seen.set(key, n + 1);
      // offset in SCREEN pixels (applied by app.js); fallback assumes ~2 units per px
      const ring = Math.ceil(n / 6), a = n * 1.047 + ring * .5, ox = n ? Math.cos(a) * 9 * ring : 0, oy = n ? Math.sin(a) * 9 * ring : 0;
      s += `<circle class="mk" cx="${(bx + ox * 2).toFixed(1)}" cy="${(by + oy * 2).toFixed(1)}" data-bx="${bx}" data-by="${by}" data-ox="${ox.toFixed(1)}" data-oy="${oy.toFixed(1)}" r="10" data-id="${esc(m.id)}" data-layer="${layer}"` +
        ` data-t-en="${esc(m.title.en)}" data-t-de="${esc(m.title.de)}" data-s-en="${esc(m.sub.en)}" data-s-de="${esc(m.sub.de)}"` +
        (m.href ? ` data-href="${esc(m.href)}"` : '') + `><title>${esc(m.title.en)}</title></circle>`;
    }
    s += '</g>';
  }
  const [hx, hy] = P([50.1109, 8.6821]);
  s += `<g class="home" aria-hidden="true"><circle cx="${hx}" cy="${hy}" r="13"/><circle class="core" cx="${hx}" cy="${hy}" r="5"/></g>`;
  const labels = [['Frankfurt', [50.11, 8.68], -1, 'base'], ['Hamburg', [53.55, 9.99], 1], ['Berlin', [52.52, 13.40], 1], [['Munich', 'München'], [48.14, 11.58], 1],
    ['Koblenz', [50.36, 7.59], -1, 'minor'], ['Leipzig', [51.34, 12.37], 1, 'minor'], ['Unterschleißheim', [48.28, 11.58], -1, 'minor'], ['London', [51.51, -0.13], -1], ['Valencia', [39.47, -0.38], 1], ['İzmir', [38.42, 27.14], 0, 'below'], [['Tbilisi', 'Tiflis'], [41.72, 44.80], -1],
    ['Istanbul', [41.01, 28.98], 1], ['Kayaköy', [36.58, 29.09], 1], ['Baku', [40.41, 49.87], 1], ['Nizwa', [22.93, 57.53], -1],
    ['Torbalı', [38.155, 27.362], 1, 'minor'], ['Bornova', [38.46, 27.216], 1, 'minor'], ['Bostanlı', [38.457, 27.096], -1, 'minor']];
  s += '<g class="labels" aria-hidden="true">';
  for (const [n, c, dir, k] of labels) {
    const [x, y] = P(c);
    const [en, de] = Array.isArray(n) ? n : [n, n];
    s += `<text class="lb${k ? ' lb-' + k : ''}" x="${x}" y="${y}" dx="${dir * 20}" dy="${k === 'below' ? 34 : -14}" text-anchor="${dir > 0 ? 'start' : dir < 0 ? 'end' : 'middle'}"${en !== de ? ` data-en="${en}" data-de="${de}"` : ''}>${en}</text>`;
  }
  s += '</g></svg>';
  return s;
}
