/* Career Atlas — progressive enhancement. The page works without this file. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = document.documentElement.dataset.lang || 'en';

  /* ---------- language ---------- */
  function setLang(l) {
    lang = l; document.documentElement.lang = l; document.documentElement.dataset.lang = l;
    $$('[data-en]').forEach(e => { const v = e.dataset[l]; if (v != null) e.textContent = v; });
    $$('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === l)));
    if (current) showPanel(current);
    try { localStorage.setItem('lang', l); } catch (e) { }
  }
  const cap = l => l === 'de' ? 'De' : 'En';
  $$('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.l)));

  /* ---------- atlas ---------- */
  const frame = $('.map-frame'), svg = frame && $('svg.atlas', frame), panel = frame && $('.panel', frame);
  let current = null, vb = [0, 0, 1600, 1100];
  function applyScale() {
    if (!svg) return;
    const px = svg.getBoundingClientRect().width || 800;
    const u = vb[2] / px;                       // user units per screen pixel
    const zoom = 1600 / vb[2];
    svg.style.setProperty('--u', u.toFixed(4));
    svg.classList.toggle('zoomed', zoom > 2.2);
    const grow = Math.min(1.5, Math.pow(zoom, 0.18));
    $$('.mk', svg).forEach(c => {
      c.setAttribute('r', ((c.closest('.L-career') ? 6.5 : c.closest('.L-dmc') ? 4.2 : 5.2) * grow * u).toFixed(2));
      c.setAttribute('cx', (+c.dataset.bx + c.dataset.ox * u * grow).toFixed(1));
      c.setAttribute('cy', (+c.dataset.by + c.dataset.oy * u * grow).toFixed(1));
    });
    $$('.home circle', svg).forEach((c, i) => c.setAttribute('r', ((i ? 3.6 : 9.5) * grow * u).toFixed(2)));
    $$('.lb', svg).forEach(t => { const an = t.getAttribute('text-anchor'), dir = an === 'end' ? -1 : an === 'middle' ? 0 : 1, below = t.classList.contains('lb-below'); t.setAttribute('dx', (dir * 10 * u).toFixed(1)); t.setAttribute('dy', ((below ? 22 : -7) * u).toFixed(1)); });
  }
  function zoomTo(target) {
    const from = vb.slice(), t0 = performance.now(), dur = reduce ? 0 : 650;
    const step = now => {
      const p = dur ? Math.min(1, (now - t0) / dur) : 1, e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      vb = from.map((v, i) => v + (target[i] - v) * e);
      svg.setAttribute('viewBox', vb.map(v => v.toFixed(1)).join(' '));
      applyScale();
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function showPanel(m) {
    current = m;
    $$('.mk.on', svg).forEach(x => x.classList.remove('on')); m.classList.add('on');
    panel.classList.add('has');
    $('.p-t', panel).textContent = m.dataset['t' + cap(lang)];
    $('.p-s', panel).textContent = m.dataset['s' + cap(lang)];
    const a = $('.p-a', panel), href = m.dataset.href || '';
    a.dataset.kind = href.startsWith('#') ? 'car' : /^https?:/.test(href) ? 'ext' : 'int';
    if (href && !href.startsWith('#')) { a.hidden = false; a.href = href; if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; } else { a.removeAttribute('target'); } }
    else if (href) { a.hidden = false; a.href = href; a.removeAttribute('target'); }
    else a.hidden = true;
  }
  if (svg) {
    const zones = JSON.parse(frame.dataset.zones || '{}');
    svg.addEventListener('click', e => { const m = e.target.closest('.mk'); if (m) showPanel(m); });
    $$('.chip[data-layer]').forEach(c => c.addEventListener('click', () => {
      const on = c.getAttribute('aria-pressed') !== 'true'; c.setAttribute('aria-pressed', String(on));
      $(`.layer[data-layer="${c.dataset.layer}"]`, svg)?.classList.toggle('off', !on);
    }));
    $$('.zbtn').forEach(b => b.addEventListener('click', () => {
      $$('.zbtn').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      if (zones[b.dataset.zone]) zoomTo(zones[b.dataset.zone]);
    }));
    const g = $('.gantt'); if (g) g.style.setProperty('--gh', g.querySelector('ol').offsetHeight + 'px');
    applyScale();
    addEventListener('resize', applyScale, { passive: true });
  }

  /* ---------- career lens ---------- */
  const career = $('#career');
  function setLens(id) {
    if (!career) return;
    career.dataset.lens = id;
    $$('.lens button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lens === id)));
    $$('.eng li', career).forEach(li => li.classList.toggle('dimmed', !li.dataset.lenses.split(' ').includes(id)));
    try { localStorage.setItem('lens', id); } catch (e) { }
  }
  $$('.lens button').forEach(b => b.addEventListener('click', () => setLens(b.dataset.lens)));
  try { const s = localStorage.getItem('lens'); if (s) setLens(s); else setLens('gis'); } catch (e) { setLens('gis'); }

  /* ---------- copy e-mail ---------- */
  $$('.copy').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); const o = b.innerHTML; b.textContent = lang === 'de' ? 'Kopiert ✓' : 'Copied ✓'; setTimeout(() => { b.innerHTML = o; }, 1600); } catch (e) { }
  }));

  setLang(lang);
})();
