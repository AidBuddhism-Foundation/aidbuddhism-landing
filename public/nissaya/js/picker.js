/* Book picker for the Nissaya reader: search + three browsing styles.
   NissayaPicker.mount(el, { style: 'cascade' | 'drill' | 'tiles', reader })
   Data: window.NISSAYA_CATALOG (build/build_catalog.py). A node with "id" is loaded in the reader. */
(function () {
  'use strict';
  const CAT = window.NISSAYA_CATALOG || [];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fold = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const kids = n => (n && n.c) || [];
  const isLeaf = n => !n.c;

  // flatten with paths; find the book abbreviation (MN, DN …) for "MN 100" style searches
  const ALL = [];
  (function walk(list, path, abbr) {
    list.forEach(n => {
      const p = path.concat([n]);
      const ab = (n.s && /^(DN|MN|SN|AN|KN)(Ṭ[ap])?$/.test(n.s)) ? n.s : abbr;
      ALL.push({ n, path: p, key: fold(n.t + ' ' + (ab && n.n ? ab + ' ' + n.n + ' ' + ab + n.n : '') + ' ' + (n.my || '')) });
      if (n.c) walk(n.c, p, ab);
    });
  })(CAT, [], null);
  const pathOfId = id => { const f = ALL.find(x => x.n.id === id); return f ? f.path : null; };
  const nm = n => /^(VIN|SUT|ABH)$/.test(n.s || '') ? n.t.replace(' Piṭaka', '') : (n.s || n.t);
  const crumbs = path => path.slice(0, -1).map(nm).join(' › ');

  function mount(el, opt) {
    const R = opt.reader, style = opt.style || 'cascade';
    const cur = () => R.state.text;
    el.classList.add('pk', 'pk-' + style);
    el.innerHTML = '<form class="pk-search" autocomplete="off"><input type="search" placeholder="Find a book or sutta…" aria-label="Find a book or sutta"><button type="submit" title="Search">⌕</button></form>' +
      '<div class="pk-results"></div><div class="pk-body"></div>';
    const form = el.querySelector('.pk-search'), input = form.querySelector('input'), res = el.querySelector('.pk-results'), body = el.querySelector('.pk-body');

    function openLeaf(n) {
      if (n.id) { R.openText(n.id); draw(); }
      else R.toast(n.t + ': transcribed, not yet in the reader.');
    }
    /* ---------- search ---------- */
    form.addEventListener('submit', e => {
      e.preventDefault();
      const q = fold(input.value.trim());
      if (!q) { res.innerHTML = ''; el.classList.remove('searching'); return; }
      const words = q.split(/\s+/);
      const hits = ALL.filter(x => words.every(w => x.key.includes(w))).slice(0, 60);
      el.classList.add('searching');
      res.innerHTML = '<div class="pk-rh"><span>' + (hits.length ? hits.length + (hits.length === 60 ? '+' : '') + ' found' : 'Nothing found in our texts') + '</span><button type="button" class="pk-clear">× close</button></div>' +
        hits.map((x, i) => '<div class="pk-hit' + (x.n.id ? ' loaded' : '') + (x.n.id === cur() ? ' on' : '') + '" data-i="' + i + '"><b>' + esc(x.n.t) + '</b><small>' + esc(crumbs(x.path)) + (isLeaf(x.n) && !x.n.id ? ' · not yet in the reader' : '') + '</small></div>').join('');
      res.querySelector('.pk-clear').onclick = () => { res.innerHTML = ''; input.value = ''; el.classList.remove('searching'); };
      res.querySelectorAll('.pk-hit').forEach(h => h.onclick = () => {
        const x = hits[+h.dataset.i];
        if (isLeaf(x.n)) { goPath(x.path); openLeaf(x.n); } else goPath(x.path);
        res.innerHTML = ''; el.classList.remove('searching');
      });
    });

    /* ---------- style state ---------- */
    let path = (pathOfId(cur()) || [CAT[0]]).slice();
    function goPath(p) { path = p.slice(); draw(); }

    /* ---------- 1. cascading dropdowns ---------- */
    function drawCascade() {
      let h = '', level = CAT, parent = null;
      for (let d = 0; d < 8; d++) {
        const label = d === 0 ? 'Text' : (parent.lv || 'Part');
        if (parent && !kids(parent).length) { h += '<label class="pk-lv"><span>' + esc(label) + '</span><select disabled><option>' + esc(parent.empty || 'Nothing yet') + '</option></select></label>'; break; }
        const sel = path[d];
        h += '<label class="pk-lv"><span>' + esc(label) + '</span><select data-d="' + d + '">' + (sel ? '' : '<option value="">— choose —</option>') +
          level.map((n, i) => '<option value="' + i + '"' + (n === sel ? ' selected' : '') + (n.c && !n.c.length ? ' class="empty"' : '') + '>' + esc((n.s && d > 1 ? n.s + ' · ' : '') + n.t) + (n.c && !n.c.length ? ' (not yet)' : '') + (isLeaf(n) && n.id ? '  ●' : '') + '</option>').join('') + '</select></label>';
        if (!sel || isLeaf(sel)) break;
        parent = sel; level = kids(sel);
      }
      // quick list of the deepest open level
      const last = path[path.length - 1];
      const listParent = last && isLeaf(last) ? path[path.length - 2] : last;
      if (listParent && kids(listParent).length && kids(listParent).every(isLeaf)) {
        h += '<div class="pk-quick"><div class="pk-qh">' + esc(listParent.t) + (listParent.sub ? ' <small>' + esc(listParent.sub) + '</small>' : '') + '</div>' +
          kids(listParent).map((n, i) => '<div class="pk-row' + (n.id ? ' loaded' : ' na') + (n.id === cur() ? ' on' : '') + '" data-i="' + i + '">' + esc(n.t) + '</div>').join('') + '</div>';
      }
      body.innerHTML = h;
      body.querySelectorAll('select[data-d]').forEach(s => s.onchange = () => {
        const d = +s.dataset.d, list = d === 0 ? CAT : kids(path[d - 1]);
        const n = list[+s.value]; if (!n) return;
        path = path.slice(0, d).concat([n]);
        // a level with only one filled choice is chosen at once
        for (let k = n; k.c; ) { const full = k.c.filter(x => x.c && x.c.length); if (full.length !== 1 || k.c.some(x => !x.c)) break; k = full[0]; path.push(k); }
        if (isLeaf(path[path.length - 1])) openLeaf(path[path.length - 1]);
        draw();
      });
      body.querySelectorAll('.pk-row').forEach(r => r.onclick = () => {
        const n = kids(listParent)[+r.dataset.i];
        path = (isLeaf(last) ? path.slice(0, -1) : path).concat([n]); openLeaf(n); draw();
      });
    }

    /* ---------- 2. drill-down list with breadcrumb ---------- */
    function drawDrill() {
      let at = path.slice(); if (at.length && isLeaf(at[at.length - 1])) at = at.slice(0, -1);
      const node = at[at.length - 1];
      const list = node ? kids(node) : CAT;
      let h = '<div class="pk-crumbs"><a data-k="0">All</a>' + at.map((n, i) => ' › <a data-k="' + (i + 1) + '">' + esc(nm(n)) + '</a>').join('') + '</div>';
      if (node) h += '<div class="pk-title">' + (at.length > 0 ? '<button class="pk-back" title="Back">‹</button>' : '') + '<div><b>' + esc(node.t) + '</b>' + (node.sub ? '<small>' + esc(node.sub) + '</small>' : '') + '</div></div>';
      if (node && !list.length) h += '<div class="pk-empty">' + esc(node.empty || 'Nothing here yet') + '</div>';
      h += list.map((n, i) => '<div class="pk-item' + (isLeaf(n) ? (n.id ? ' loaded' : ' na') : '') + (n.id === cur() ? ' on' : '') + (n.c && !n.c.length ? ' na' : '') + '" data-i="' + i + '">' +
        (n.s && !isLeaf(n) ? '<span class="pk-chip">' + esc(n.s) + '</span>' : (n.my && at.length === 0 ? '<span class="pk-chip my">' + esc(n.my) + '</span>' : '')) +
        '<span class="pk-t">' + esc(n.t) + (n.sub ? '<small>' + esc(n.sub) + '</small>' : '') + (n.c && !n.c.length ? '<small>not yet</small>' : '') + '</span>' +
        (isLeaf(n) ? (n.id ? '<span class="pk-dot" title="In the reader">●</span>' : '') : '<span class="pk-go">›</span>') + '</div>').join('');
      body.innerHTML = h;
      body.querySelectorAll('.pk-crumbs a').forEach(a => a.onclick = () => goPath(at.slice(0, +a.dataset.k)));
      const back = body.querySelector('.pk-back'); if (back) back.onclick = () => goPath(at.slice(0, -1));
      body.querySelectorAll('.pk-item').forEach(r => r.onclick = () => {
        const n = list[+r.dataset.i];
        if (isLeaf(n)) { path = at.concat([n]); openLeaf(n); } else goPath(at.concat([n]));
      });
    }

    /* ---------- 3. book tiles + accordion ---------- */
    function drawTiles() {
      const type = path[0] || CAT[0];
      const pit = path[1] && kids(type).includes(path[1]) ? path[1] : (kids(type).find(n => kids(n).length) || kids(type)[0]);
      const book = path[2] && pit && kids(pit).includes(path[2]) ? path[2] : null;
      let h = '';
      const rec = (R.state.recent || []).filter(r => r.id && window.NISSAYA_TEXTS[r.id]);
      if (rec.length) {
        h += '<div class="pk-cont"><div class="pk-qh">Continue reading</div>' + rec.slice(0, 2).map(r => { const t = window.NISSAYA_TEXTS[r.id]; return '<div class="pk-card" data-id="' + r.id + '" data-p="' + r.page + '"><b>' + esc(t.title.replace(' — Aṭṭhakathā Nissaya', '')) + '</b><small>Aṭṭhakathā · page ' + t.pages[r.page] + ' of ' + t.pages[0] + '–' + t.pages[t.pages.length - 1] + '</small><span class="pk-bar"><i style="width:' + Math.round((r.page + 1) / t.pages.length * 100) + '%"></i></span></div>'; }).join('') + '</div>';
      }
      h += '<div class="pk-seg">' + CAT.map((n, i) => '<button data-t="' + i + '" class="' + (n === type ? 'on' : '') + '">' + esc(n.t) + '</button>').join('') + '</div>';
      if (!kids(type).length) h += '<div class="pk-empty">' + esc(type.empty || 'Nothing yet') + '</div>';
      else {
        h += '<div class="pk-seg small">' + kids(type).map((n, i) => '<button data-p="' + i + '" class="' + (n === pit ? 'on' : '') + (kids(n).length ? '' : ' na') + '">' + esc(n.t.replace(' Piṭaka', '')) + '</button>').join('') + '</div>';
        if (pit && !kids(pit).length) h += '<div class="pk-empty">' + esc(pit.empty || 'Nothing yet') + '</div>';
        else if (pit) h += '<div class="pk-tiles">' + kids(pit).map((n, i) => '<button class="pk-tile' + (n === book ? ' on' : '') + '" data-b="' + i + '"><span class="pk-chip big">' + esc(n.s || n.t.slice(0, 2)) + '</span><span>' + esc(n.t) + '</span></button>').join('') + '</div>';
        if (book) {
          const open = new Set(path);
          const tree = (list, d) => list.map(n => isLeaf(n)
            ? '<div class="pk-row' + (n.id ? ' loaded' : ' na') + (n.id === cur() ? ' on' : '') + '" data-leaf="' + ALL.findIndex(x => x.n === n) + '">' + esc(n.t) + '</div>'
            : '<details' + (open.has(n) ? ' open' : '') + '><summary>' + esc(n.t) + (n.sub ? ' <small>' + esc(n.sub) + '</small>' : '') + '</summary><div class="pk-in">' + tree(kids(n), d + 1) + '</div></details>').join('');
          h += '<div class="pk-tree"><div class="pk-qh">' + esc(book.t) + (book.note ? ' <small>' + esc(book.note) + '</small>' : '') + '</div>' + tree(kids(book), 0) + '</div>';
        }
      }
      body.innerHTML = h;
      body.querySelectorAll('.pk-card').forEach(c => c.onclick = () => { R.openText(c.dataset.id, +c.dataset.p); path = pathOfId(c.dataset.id) || path; draw(); });
      body.querySelectorAll('[data-t]').forEach(b => b.onclick = () => goPath([CAT[+b.dataset.t]]));
      body.querySelectorAll('[data-p]').forEach(b => { if (b.classList.contains('pk-card')) return; b.onclick = () => goPath([type, kids(type)[+b.dataset.p]]); });
      body.querySelectorAll('[data-b]').forEach(b => b.onclick = () => goPath([type, pit, kids(pit)[+b.dataset.b]]));
      body.querySelectorAll('[data-leaf]').forEach(r => r.onclick = () => { const x = ALL[+r.dataset.leaf]; path = x.path; openLeaf(x.n); });
    }

    function draw() { if (style === 'drill') drawDrill(); else if (style === 'tiles') drawTiles(); else drawCascade(); }
    draw();
    return { draw };
  }

  window.NissayaPicker = { mount };
})();
