// Static site generator for the career atlas. Run: npm run build  → dist/
// Every visible fact comes from content/career.json; interface labels from content/ui.json.
import fs from 'node:fs';
import path from 'node:path';
import { atlasSVG, regionBoxes } from './map.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DIST = path.join(ROOT, 'dist');
const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/career.json'), 'utf8'));
const UI = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/ui.json'), 'utf8'));
const SITE_URL = process.env.SITE_URL || 'https://barisparlatangiller.github.io/career-atlas/';

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const bi = o => (o && typeof o === 'object' && 'en' in o) ? o : { en: String(o ?? ''), de: String(o ?? '') };
/** bilingual inline text: rendered in English, swapped client-side */
const T = (o, tag = 'span', attrs = '') => { const b = bi(o); return b.en === b.de ? `<${tag}${attrs}>${esc(b.en)}</${tag}>` : `<${tag}${attrs} data-en="${esc(b.en)}" data-de="${esc(b.de)}">${esc(b.en)}</${tag}>`; };
const U = (k, tag, attrs) => T(UI[k], tag, attrs);

const SECTION = Object.fromEntries(D.sections.map(s => [s.id, s]));
const PROJECTS = D.projects;
const SCALE = {
  street: { en: 'Street', de: 'Straße' }, square: { en: 'Square', de: 'Platz' }, district: { en: 'District', de: 'Quartier' }, city: { en: 'City', de: 'Stadt' },
  region: { en: 'Region', de: 'Region' }, watershed: { en: 'Watershed', de: 'Einzugsgebiet' }, nation: { en: 'Nation', de: 'Land' }, speculative: { en: 'Speculative', de: 'Spekulativ' }, building: { en: 'Building', de: 'Gebäude' }
};

// ---------- fonts ----------
const LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const LATINEXT = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';
const fontCSS = rel => [['Oswald', 'oswald', 500, 'normal'], ['Oswald', 'oswald', 600, 'normal'], ['Newsreader', 'newsreader', 400, 'normal'], ['Newsreader', 'newsreader', 400, 'italic'],
['DM Sans', 'dm-sans', 400, 'normal'], ['DM Sans', 'dm-sans', 500, 'normal'], ['DM Mono', 'dm-mono', 400, 'normal']]
  .flatMap(([fam, f, w, st]) => [['latin', LATIN], ['latin-ext', LATINEXT]].map(([sub, ur]) =>
    `@font-face{font-family:'${fam}';font-style:${st};font-weight:${w};font-display:swap;src:url(${rel}fonts/${f}-${sub}-${w}-${st}.woff2) format('woff2');unicode-range:${ur}}`)).join('');

// ---------- shared chrome ----------
function head({ title, desc, rel, canonical, ogImage }) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}"><meta name="theme-color" content="#f4f0e8">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}"><meta property="og:image" content="${ogImage}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${rel}favicon.svg" type="image/svg+xml">
<link rel="preload" href="${rel}fonts/oswald-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>
<script>try{var l=localStorage.getItem('lang')||((navigator.language||'').toLowerCase().indexOf('de')===0?'de':'en');document.documentElement.lang=l;document.documentElement.dataset.lang=l}catch(e){}</script>
<style>${fontCSS(rel)}</style><link rel="stylesheet" href="${rel}styles.css"></head>`;
}
function header(rel, home) {
  const a = (id, k) => `<a href="${home ? '' : rel}#${id}">${U(k)}</a>`;
  return `<a class="skip" href="#main">${U('skip')}</a>
<header class="top"><div class="wrap">
<a class="mark" href="${home ? '#top' : rel}"><span class="mono">Barış Parlatangiller</span><span class="mono dim"> · Urban Systems &amp; Spatial Intelligence</span></a>
<nav aria-label="Sections">${a('atlas', 'nav_atlas')}${a('career', 'nav_career')}${a('work', 'nav_work')}${a('method', 'nav_method')}${a('cv', 'nav_cv')}${a('contact', 'nav_contact')}</nav>
<div class="lang" role="group" aria-label="Language / Sprache"><button type="button" data-l="en" aria-pressed="true">EN</button><button type="button" data-l="de" aria-pressed="false">DE</button></div>
</div></header>`;
}
function footer(rel) {
  return `<footer class="foot"><div class="wrap"><span class="mono">© 2026 Barış Parlatangiller</span>${U('footer', 'span', ' class="mono dim"')}<a class="mono" href="${esc(D.person.links.github)}">GitHub</a></div></footer>
<script src="${rel}app.js" defer></script></body></html>`;
}

// ---------- atlas markers ----------
function markers() {
  const m = [];
  const careerPlaces = [
    { id: 'izmir', coords: [38.4237, 27.1428], t: { en: 'İzmir', de: 'İzmir' }, s: { en: '2014–2022 · Dokuz Eylül University · BEB Development Agency · SINIR Planning · Municipality of Konak', de: '2014–2022 · Dokuz-Eylül-Universität · BEB Entwicklungsagentur · SINIR Planning · Stadtverwaltung Konak' } },
    { id: 'frankfurt', coords: [50.1109, 8.6821], t: { en: 'Frankfurt am Main', de: 'Frankfurt am Main' }, s: { en: 'Home base · Albert Speer + Partner 2019–2020 and 2022–2024', de: 'Standort · Albert Speer + Partner 2019–2020 und 2022–2024' } },
    { id: 'munich', coords: [48.1374, 11.5755], t: { en: 'Munich', de: 'München' }, s: { en: '2024–2025 · Mahl Gebhard Konzepte', de: '2024–2025 · Mahl Gebhard Konzepte' } },
  ];
  careerPlaces.forEach(c => m.push({ layer: 'career', id: c.id, coords: c.coords, title: c.t, sub: c.s, href: '#career' }));
  const cons = D.experience.find(e => e.id === 'freelance');
  (cons.engagements || []).forEach(e => e.coords && m.push({ layer: 'consult', id: e.id, coords: e.coords, title: e.title, sub: { en: `${e.place} · ${e.text.en}`, de: `${e.place} · ${e.text.de}` }, href: '#career' }));
  PROJECTS.forEach(p => p.coords && m.push({ layer: p.section, id: p.id, coords: p.coords, title: { en: p.title, de: p.title }, sub: p.subtitle, href: `work/${p.id}/` }));
  const giDays = new Set(PROJECTS.map(p => (p.context || '').match(/30DMC Day (\d+)/)).filter(Boolean).map(x => +x[1]));
  D.series.days.forEach(d => d.coords && !giDays.has(d.day) && m.push({ layer: 'dmc', id: `dmc${d.day}`, coords: d.coords, title: { en: `#30DayMapChallenge · Day ${d.day}`, de: `#30DayMapChallenge · Tag ${d.day}` }, sub: { en: `${d.city} · ${d.title}`, de: `${d.city} · ${d.title}` }, href: d.url || D.series.hub }));
  return m;
}

// ---------- sections ----------
function mapList() {
  const ms = markers(), order = ['career', 'consult', 'pp', 'gi', 'dc', 'dmc'];
  return order.map(l => `<h3 class="mono">${U('layer_' + l)}</h3><ul>${ms.filter(m => m.layer === l).map(m => `<li>${m.href ? `<a href="${esc(m.href)}">${T(m.title)}</a>` : T(m.title)} — ${T(m.sub)}</li>`).join('')}</ul>`).join('');
}
function hero(svg) {
  const zones = regionBoxes();
  const layers = ['career', 'consult', 'pp', 'gi', 'dc', 'dmc'];
  return `<section class="hero wrap" id="top" aria-labelledby="h1">
<div class="hero-txt">
<h1 id="h1" class="name">Barış Parlatangiller</h1>
<p class="role">${U('role_line')}</p>
<p class="statement" aria-label="${esc(UI.kicker_statement.en)}">${T({ en: 'Cities are systems,', de: 'Städte sind Systeme,' })}<br><em>${T({ en: 'not objects.', de: 'keine Objekte.' })}</em></p>
<div class="rule" aria-hidden="true"></div>
<p class="tag">${T(D.person.tagline)}</p>
<div class="acts"><a class="btn p" href="#work">${U('cta_work')} <span aria-hidden="true">→</span></a><a class="btn" href="#cv">${U('cta_cv')}</a><a class="btn" href="#contact">${U('cta_contact')}</a></div>
<p class="mono dim based">${U('based')}</p>
</div>
<div class="hero-map" id="atlas">
<div class="map-frame" data-zones='${JSON.stringify(zones)}'>${svg}
<div class="panel" aria-live="polite"><p class="p-k mono">${U('map_hint')}</p><p class="p-t"></p><p class="p-s"></p><a class="p-a" hidden>${U('map_open', 'span', ' class="v-int"')}${U('map_career', 'span', ' class="v-car"')}${U('map_ext', 'span', ' class="v-ext"')} <span aria-hidden="true">→</span></a></div></div>
<div class="map-ctl">
<div class="ctl-row" role="group" aria-label="Layers"><span class="mono">${U('map_show')}</span>${layers.map(l => `<button type="button" class="chip k-${l}" data-layer="${l}" aria-pressed="true"><i aria-hidden="true"></i>${U('layer_' + l)}</button>`).join('')}<span class="chip static"><i class="home-i" aria-hidden="true"></i>${U('home_base')}</span></div>
<div class="ctl-row" role="group" aria-label="Zoom"><span class="mono">${U('map_zoom')}</span>${Object.keys(zones).map(z => `<button type="button" class="zbtn" data-zone="${z}" aria-pressed="${z === 'all'}">${U('z_' + z)}</button>`).join('')}</div>
<details class="maplist"><summary class="mono">${U('map_list')}</summary><div class="ml">${mapList()}</div></details>
</div></div></section>`;
}

function facts() {
  return `<div class="wrap"><div class="facts">${D.person.facts.map(f => `<div class="f"><b>${esc(f.n)}</b>${T(f.label)}</div>`).join('')}</div></div>`;
}

const YM = s => { if (!s) return 2026.95; const [y, m] = String(s).split('-').map(Number); return y + ((m || 1) - 1) / 12; };
function career() {
  const rows = [
    ['Dokuz Eylül University', { en: 'B.Sc. City & Regional Planning', de: 'B.Sc. Stadt- und Regionalplanung' }, '2014-09', '2018-06', 'edu'],
    ['IYTE & Ege University', { en: 'Postgraduate coursework', de: 'Postgraduale Studien' }, '2018-06', '2021-01', 'edu'],
    ['BEB Development Agency', { en: 'Regional & urban planner / GIS analyst', de: 'Regional- & Stadtplaner / GIS-Analyst' }, '2018-02', '2019-08', 'plan'],
    ['Albert Speer + Partner', { en: 'GIS analyst & urban planner', de: 'GIS-Analyst & Stadtplaner' }, '2019-09', '2020-12', 'plan'],
    ['SINIR Planning', { en: 'Project manager', de: 'Projektleiter' }, '2021-01', '2021-09', 'lead'],
    ['Municipality of Konak', { en: 'Urban planner & GIS analyst', de: 'Stadtplaner & GIS-Analyst' }, '2021-10', '2022-05', 'gis'],
    ['Albert Speer + Partner', { en: 'Urban planner & GIS expert', de: 'Stadtplaner & GIS-Experte' }, '2022-06', '2023-08', 'plan'],
    ['Albert Speer + Partner', { en: 'Team lead · urban planning & GIS', de: 'Teamleiter · Stadtplanung & GIS' }, '2023-09', '2024-09', 'lead'],
    ['Mahl Gebhard Konzepte', { en: 'Senior GIS expert · urban planner', de: 'Senior GIS-Experte · Stadtplaner' }, '2024-10', '2025-05', 'gis'],
    ['Independent consulting', { en: 'Urban planning, GIS & spatial analytics', de: 'Stadtplanung, GIS & räumliche Analytik' }, '2025-06', null, 'lead'],
  ];
  const Y0 = 2014.5, Y1 = 2027.0, pc = y => ((y - Y0) / (Y1 - Y0) * 100).toFixed(2);
  const gantt = `<div class="gantt" aria-hidden="true"><div class="yrs">${Array.from({ length: 12 }, (_, i) => 2015 + i).map(y => `<span style="left:${pc(y)}%">${y}</span>`).join('')}</div><ol>${rows.map(([o, r, a, b, k], i) => {
    const A = YM(a), B = YM(b); const right = A > 2021.5;
    return `<li class="k-${k}${right ? ' r' : ''}" style="--a:${pc(A)}%;--w:${(pc(B) - pc(A)).toFixed(2)}%"><span class="bar"></span><span class="who"><b>${esc(o)}</b>${T(r)}</span></li>`;
  }).join('')}</ol></div>`;
  const lensBtns = D.person.lenses.map((l, i) => `<button type="button" data-lens="${l.id}" aria-pressed="${i === 0}">${T(l.label)}</button>`).join('');
  const fmt = s => s ? s.split('-').reverse().join('/') : null;
  const exp = D.experience.map(e => {
    const dates = `${fmt(e.from)} – ${e.to ? fmt(e.to) : T(UI.today)}`;
    const role = e.role_by_lens ? Object.entries(e.role_by_lens).map(([k, v]) => T(v, 'span', ` class="lr lr-${k}"`)).join('') : T(e.role);
    const pts = (e.points || []).map(p => `<li>${T(p)}</li>`).join('');
    const eng = e.engagements ? `<p class="mono eng-h">${U('engagements')} · ${e.engagements.length}</p><ol class="eng">${e.engagements.map(g => `<li data-lenses="${g.lenses.join(' ')}"><b>${T(g.title)}</b><span class="mono dim">${esc(g.place)}</span><p>${T(g.text)}</p></li>`).join('')}</ol><p class="dim small">${T(e.clients_note)}</p>` : '';
    return `<article class="job"><p class="mono dim">${dates}</p><div><h3>${role}</h3><p class="org">${esc(e.org)} · ${esc(e.place)}</p>${pts ? `<ul>${pts}</ul>` : ''}${eng}</div></article>`;
  }).join('');
  const edu = D.education.map(e => `<li><b>${T(e.degree)}</b><span class="dim">${esc(e.org)} · ${esc(e.place)} · ${esc(String(e.from).slice(0,4))}–${esc(String(e.to).slice(0,4))}</span></li>`).join('');
  const langs = D.person.languages.map(l => `<li><span>${T(l.lang)}</span><span class="mono dim">${T(l.level)}</span></li>`).join('');
  const awards = D.awards.map(a => `<li>${T(a.title)}</li>`).join('');
  return `<section class="blk wrap" id="career" aria-labelledby="h-career" data-lens="gis">
<div class="blkhd"><span class="mono">01 — ${U('career_kicker')}</span></div>
<h2 id="h-career">${U('career_title_a')} <em>${U('career_title_b')}</em></h2>
${gantt}
<div class="legend">${[['lead', 'leg_lead'], ['plan', 'leg_plan'], ['gis', 'leg_gis'], ['edu', 'leg_edu']].map(([k, l]) => `<span class="k-${k}"><i></i>${U(l)}</span>`).join('')}</div>
<div class="lens" role="group" aria-labelledby="lens-l"><span class="mono" id="lens-l">${U('lens_label')}</span>${lensBtns}</div>
<div class="jobs">${exp}</div>
<div class="creds"><div><h3 class="h3">${U('edu_title')}</h3><ul class="clean">${edu}</ul></div><div><h3 class="h3">${U('lang_title')}</h3><ul class="clean langs">${langs}</ul></div><div><h3 class="h3">${U('awards_title')}</h3><ul class="clean">${awards}</ul></div></div>
</section>`;
}

function works() {
  const card = p => `<a class="w" href="work/${p.id}/"><figure><picture><source type="image/webp" srcset="images/${p.id}-thumb-600.webp 600w, images/${p.id}-thumb.webp 900w" sizes="(max-width:960px) 92vw, 24vw"><img src="images/${p.id}-thumb.jpg" alt="" loading="lazy" decoding="async" width="900" height="675"></picture></figure><span class="code mono">${p.section.toUpperCase()} ${p.id.slice(2)}</span><b>${esc(p.title)}</b>${T(p.subtitle, 'span', ' class="sub"')}</a>`;
  return `<section class="blk wrap" id="work" aria-labelledby="h-work"><div class="blkhd"><span class="mono">02 — ${U('work_kicker')}</span><span class="mono dim">${PROJECTS.length} ${U('projects')}</span></div>
<h2 id="h-work">${U('work_title_a')} <em>${U('work_title_b')}</em></h2>
${D.sections.map(s => { const ps = PROJECTS.filter(p => p.section === s.id); return `<div class="sec s-${s.id}"><div class="sechd"><span class="no" aria-hidden="true">${s.no}</span><h3>${T(s.title)}</h3><p class="motto">${T(s.motto)}</p><p class="mono dim">${ps.length} ${U('projects')}</p></div><div class="wg">${ps.map(card).join('')}</div></div>`; }).join('')}
</section>`;
}

function feature() {
  const p = PROJECTS.find(x => x.id === 'gi01');
  return `<section class="feat" aria-label="${esc(p.title)}"><picture><source type="image/webp" srcset="images/${p.id}-full.webp"><img src="images/${p.id}-full.jpg" alt="${esc(p.title)}: ${esc(p.subtitle.en)}" loading="lazy" decoding="async" width="2000" height="1414"></picture>
<a class="cap" href="work/${p.id}/"><span class="mono">GI 01 · ${T(SECTION.gi.title)}</span><span class="ct">${esc(p.title)}.</span>${T(p.subtitle, 'span', ' class="cs"')}<span class="mono more">${T(UI.map_open)} →</span></a></section>`;
}

function method() {
  const steps = [
    [{ en: 'Input', de: 'Input' }, { en: 'Collect & understand', de: 'Sammeln & verstehen' }, { en: 'Aggregate diverse spatial sources to capture the city as it is.', de: 'Vielfältige räumliche Quellen bündeln, um die Stadt so zu erfassen, wie sie ist.' }],
    [{ en: 'Process', de: 'Prozess' }, { en: 'Clean & structure', de: 'Bereinigen & strukturieren' }, { en: 'Prepare reliable, connected datasets and automate repeatable workflows.', de: 'Verlässliche, verknüpfte Datensätze aufbereiten und wiederkehrende Abläufe automatisieren.' }],
    [{ en: 'Model', de: 'Modell' }, { en: 'Analyse & evaluate', de: 'Analysieren & bewerten' }, { en: 'Translate data into spatial insights and test design directions.', de: 'Daten in räumliche Erkenntnisse übersetzen und Entwurfsrichtungen testen.' }],
    [{ en: 'Decision', de: 'Entscheidung' }, { en: 'Communicate & decide', de: 'Kommunizieren & entscheiden' }, { en: 'Make complex insights clear, comparable and actionable.', de: 'Komplexe Erkenntnisse klar, vergleichbar und umsetzbar machen.' }],
    [{ en: 'Experience', de: 'Erlebnis' }, { en: 'Design & activate', de: 'Gestalten & aktivieren' }, { en: 'Shape places and experiences that people can feel and use.', de: 'Orte und Erlebnisse gestalten, die Menschen spüren und nutzen können.' }],
  ];
  const comp = [
    ['sage', { en: 'Urban & regional planning', de: 'Stadt- & Regionalplanung' }, { en: 'Masterplanning, strategic development, infrastructure, mobility and climate resilience, from street to region.', de: 'Masterplanung, strategische Entwicklung, Infrastruktur, Mobilität und Klimaresilienz, von der Straße bis zur Region.' }, ['Masterplanning', 'Land use', 'Climate adaptation', 'Green infrastructure', 'Mobility', 'TOD & station areas']],
    ['slate', { en: 'Geospatial intelligence', de: 'Geodaten-Intelligenz' }, { en: 'Spatial analytics, GIS, automation and digital tools that turn data into evidence for decisions.', de: 'Räumliche Analytik, GIS, Automatisierung und digitale Werkzeuge, die Daten zu Entscheidungsgrundlagen machen.' }, ['ArcGIS Pro', 'QGIS', 'PostGIS', 'FME', 'Python', 'GeoPandas', 'Rasterio', 'Remote sensing', 'GeoAI', 'Web mapping']],
    ['forest', { en: 'Project management & leadership', de: 'Projektmanagement & Führung' }, { en: 'Cross-functional coordination, stakeholder management, team leadership and project delivery.', de: 'Bereichsübergreifende Koordination, Stakeholder-Management, Teamführung und Projektabwicklung.' }, ['Project coordination', 'Stakeholders', 'Team leadership', 'Training', 'QA/QC']],
  ];
  const tools = [[{ en: 'GIS & data', de: 'GIS & Daten' }, ['ArcGIS Pro', 'QGIS', 'PostGIS', 'FME', 'Remote sensing', 'GeoAI']], [{ en: 'Code & automation', de: 'Code & Automatisierung' }, ['Python', 'GeoPandas', 'Rasterio', 'Shapely', 'ModelBuilder', 'GitHub Pages']], [{ en: 'Design & delivery', de: 'Gestaltung & Ausgabe' }, ['Adobe CC', 'AutoCAD', 'Rhino', 'Power BI', 'MS Office', 'AI assistants']]];
  return `<section class="blk wrap" id="method" aria-labelledby="h-method"><div class="blkhd"><span class="mono">03 — ${U('method_kicker')}</span></div>
<h2 id="h-method">${U('method_title_a')} <em>${U('method_title_b')}</em></h2>
<ol class="steps">${steps.map(([a, b, c], i) => `<li><span class="mono n">0${i + 1}</span><h3>${T(a)}</h3><p class="mono dim">${T(b)}</p><p>${T(c)}</p></li>`).join('')}</ol>
<div class="comp">${comp.map(([c, t, d, tags]) => `<div class="cg c-${c}"><h3>${T(t)}</h3><p>${T(d)}</p><ul class="tags">${tags.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>
<div class="tools"><h3 class="h3">${U('tools')}</h3>${tools.map(([t, xs]) => `<div><span class="mono dim">${T(t)}</span><p>${xs.map(esc).join(' · ')}</p></div>`).join('')}</div>
</section>`;
}

function dmc() {
  const gi = new Map(PROJECTS.map(p => [(p.context || '').match(/30DMC Day (\d+)/)?.[1], p]).filter(([k]) => k));
  return `<section class="blk wrap dmc" id="series" aria-labelledby="h-dmc"><div class="blkhd"><span class="mono">04 — ${U('dmc_kicker')}</span><a class="mono" href="${esc(D.series.hub)}">${U('dmc_hub')} ↗</a></div>
<div class="dmc-g"><div><h2 id="h-dmc">${U('dmc_title')}</h2><p class="lede">${U('dmc_text')}</p><a class="btn" href="${esc(D.series.hub)}">${U('dmc_hub')} ↗</a></div>
<ol class="days">${D.series.days.map(d => { const p = gi.get(String(d.day)); const href = p ? `work/${p.id}/` : (d.url || D.series.hub); return `<li><a href="${esc(href)}"${p ? ' class="gi"' : ''}><span class="mono">${String(d.day).padStart(2, '0')}</span><span>${esc(p ? p.title : d.title)}</span><span class="mono dim">${esc(d.city)}</span></a></li>`; }).join('')}</ol></div></section>`;
}

function cv() {
  const files = { gis: ['Parlatangiller_CV_GIS_EN.pdf', 'Parlatangiller_Lebenslauf_GIS_DE.pdf'], planning: ['Parlatangiller_CV_Planning_EN.pdf', 'Parlatangiller_Lebenslauf_Planung_DE.pdf'], site: ['Parlatangiller_CV_SiteSelection_EN.pdf', null] };
  return `<section class="blk wrap" id="cv" aria-labelledby="h-cv"><div class="blkhd"><span class="mono">05 — ${U('cv_kicker')}</span></div>
<h2 id="h-cv">${U('cv_title')}</h2><p class="lede">${U('cv_text')}</p>
<div class="cvs">${D.person.lenses.map(l => { const [en, de] = files[l.id]; return `<div class="cvc"><h3>${T(l.label)}</h3><a class="btn p" href="cv/${en}" download>${U('cv_en')} ↓</a>${de ? `<a class="btn" href="cv/${de}" download>${U('cv_de')} ↓</a>` : ''}</div>`; }).join('')}</div></section>`;
}

function contact() {
  const L = D.person.links;
  return `<section class="contact wrap" id="contact" aria-labelledby="h-contact"><h2 id="h-contact">${U('contact_a')} <em>${U('contact_b')}</em></h2>
<div><p class="mono">${U('nav_contact')}</p><p class="mail"><a href="mailto:${esc(D.person.email)}">${esc(D.person.email)}</a> <button type="button" class="copy mono" data-copy="${esc(D.person.email)}">${U('copy')}</button></p>
<p class="links"><a href="${esc(L.linkedin)}">LinkedIn ↗</a><a href="${esc(L.github)}">GitHub ↗</a><a href="${esc(L.series)}">#30DayMapChallenge ↗</a></p>
<p class="mono dim">${U('based')}</p></div></section>`;
}

// ---------- project page ----------
function projectPage(p, i) {
  const rel = '../../';
  const s = SECTION[p.section];
  const prev = PROJECTS[(i - 1 + PROJECTS.length) % PROJECTS.length], next = PROJECTS[(i + 1) % PROJECTS.length];
  const cs = p.case_study || {};
  const has = k => cs[k] && (cs[k].en || cs[k].de);
  const csBlock = (has('question') || has('overview') || has('role')) ? `<div class="wrap cs">
${has('lead') ? T(cs.lead, 'p', ' class="cs-lead"') : ''}
${has('role') ? `<div class="cs-role"><h2 class="mono">${T({ en: 'My role', de: 'Meine Rolle' })}</h2>${T(cs.role, 'p')}</div>` : ''}
<div class="cs-g">${has('question') ? `<div><h2 class="mono">${T({ en: 'Research question', de: 'Fragestellung' })}</h2>${T(cs.question, 'p')}</div>` : ''}${has('overview') ? `<div><h2 class="mono">${T({ en: 'Overview', de: 'Überblick' })}</h2>${T(cs.overview, 'p')}</div>` : ''}</div>
${has('note') ? T(cs.note, 'p', ' class="small dim"') : ''}<div class="cs-g small">${has('data') ? `<div><h2 class="mono">${T({ en: 'Data sources', de: 'Datenquellen' })}</h2><p lang="en">${esc(cs.data.en)}</p></div>` : ''}${has('limits') ? `<div><h2 class="mono">${T({ en: 'Limitations', de: 'Grenzen' })}</h2><p lang="en">${esc(cs.limits.en)}</p></div>` : ''}</div></div>` : '';
  const desc = `${p.title} — ${p.subtitle.en}. ${s.title.en}, portfolio of Barış Parlatangiller.`;
  return head({ title: `${p.title} · Barış Parlatangiller`, desc, rel, canonical: `${SITE_URL}work/${p.id}/`, ogImage: `${SITE_URL}images/${p.id}-thumb.jpg` }) +
    `<body class="proj s-${p.section}">${header(rel, false)}<main id="main">
<div class="wrap phd"><a class="mono back" href="${rel}#work">← ${U('back')}</a>
<p class="mono code">${p.section.toUpperCase()} ${p.id.slice(2)} · ${T(s.title)}</p>
<h1>${esc(p.title)}.</h1>${T(p.subtitle, 'p', ' class="psub"')}
<dl class="meta">${p.place ? `<div><dt class="mono">${U('location')}</dt><dd>${esc(p.place)}</dd></div>` : ''}<div><dt class="mono">${U('scale')}</dt><dd>${T(SCALE[p.scale] || p.scale)}</dd></div>${p.context ? `<div><dt class="mono">${U('context')}</dt><dd>${esc(p.context)}</dd></div>` : ''}${p.link ? `<div><dt class="mono">Web</dt><dd><a href="${esc(p.link)}">${U('live_site')} ↗</a></dd></div>` : ''}</dl></div>
<figure class="pfull"><picture><source type="image/webp" srcset="${rel}images/${p.id}-full.webp"><img src="${rel}images/${p.id}-full.jpg" alt="${esc(p.title)} — ${esc(p.subtitle.en)}" width="2000" height="1414" fetchpriority="high"></picture><figcaption class="wrap mono"><a href="${rel}images/${p.id}-full.jpg">${U('full_res')} ↗</a></figcaption></figure>
${csBlock}
${p.images.board ? `<figure class="wrap pboard"><figcaption class="mono">${p.section === 'dc' ? T({ en: 'Concept board', de: 'Konzepttafel' }) : U('board')}</figcaption><a href="${rel}${p.images.board.replace('images/', 'images/')}"><img src="${rel}${p.images.board}" alt="${esc(p.title)} — technical board" loading="lazy" width="2000" height="1414"></a></figure>` : ''}
<nav class="wrap pnav" aria-label="Projects"><a href="${rel}work/${prev.id}/"><span class="mono">← ${U('prev')}</span><b>${esc(prev.title)}</b></a><a href="${rel}work/${next.id}/" class="nx"><span class="mono">${U('next')} →</span><b>${esc(next.title)}</b></a></nav>
</main>` + footer(rel);
}

// ---------- write ----------
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
fs.cpSync(path.join(ROOT, 'public'), DIST, { recursive: true });
fs.copyFileSync(path.join(ROOT, 'src/styles.css'), path.join(DIST, 'styles.css'));
fs.copyFileSync(path.join(ROOT, 'src/app.js'), path.join(DIST, 'app.js'));

const svg = atlasSVG(markers());
const jsonld = { '@context': 'https://schema.org', '@type': 'Person', name: 'Barış Parlatangiller', jobTitle: 'Senior Urban & Regional Planner, Geospatial Intelligence Specialist', address: { '@type': 'PostalAddress', addressLocality: 'Frankfurt am Main', addressCountry: 'DE' }, email: `mailto:${D.person.email}`, url: SITE_URL, sameAs: [D.person.links.linkedin, D.person.links.github], alumniOf: 'Dokuz Eylül University', knowsLanguage: ['en', 'de', 'tr'] };
const index = head({ title: UI.meta_title.en, desc: UI.meta_desc.en, rel: '', canonical: SITE_URL, ogImage: `${SITE_URL}og.jpg` }) +
  `<body class="home">${header('', true)}<main id="main">${hero(svg)}${facts()}${career()}${works()}${feature()}${method()}${dmc()}${cv()}${contact()}</main>
<script type="application/ld+json">${JSON.stringify(jsonld)}</script>` + footer('');
fs.writeFileSync(path.join(DIST, 'index.html'), index);
PROJECTS.forEach((p, i) => { const dir = path.join(DIST, 'work', p.id); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'index.html'), projectPage(p, i)); });
fs.writeFileSync(path.join(DIST, '404.html'), head({ title: 'Not found · Barış Parlatangiller', desc: 'Page not found', rel: SITE_URL, canonical: SITE_URL, ogImage: `${SITE_URL}og.jpg` }) +
  `<body><main id="main" class="wrap nf"><p class="mono">404</p><h1>${T({ en: 'Off the map.', de: 'Außerhalb der Karte.' })}</h1><p><a class="btn" href="${SITE_URL}">${T({ en: 'Back to the atlas', de: 'Zurück zum Atlas' })}</a></p></main><script>/* no app on 404 */</script></body></html>`);
fs.writeFileSync(path.join(DIST, '.nojekyll'), '');
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${SITE_URL}</loc></url>${PROJECTS.map(p => `<url><loc>${SITE_URL}work/${p.id}/</loc></url>`).join('')}</urlset>`);
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}sitemap.xml\n`);
console.log(`built ${PROJECTS.length + 2} pages → dist/ (index ${(fs.statSync(path.join(DIST, 'index.html')).size / 1024).toFixed(0)} KB)`);
