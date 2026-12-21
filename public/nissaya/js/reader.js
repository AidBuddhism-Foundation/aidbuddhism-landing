/* Nissaya study reader — shared engine for the three design mock-ups.
   Each design supplies its own layout; elements are found by data-r="role".
   Data: window.NISSAYA_BOOKS, window.NISSAYA_TEXTS (built by build/build_mn100.py). */
(function () {
  'use strict';
  const BOOKS = window.NISSAYA_BOOKS, TEXTS = window.NISSAYA_TEXTS;
  const $ = (r, root = document) => root.querySelector('[data-r="' + r + '"]');
  const $$ = (r, root = document) => Array.from(root.querySelectorAll('[data-r="' + r + '"]'));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const scrollToEl = (el, smooth) => {
    let p = el.parentElement;
    while (p && p !== document.body && !(/(auto|scroll)/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight)) p = p.parentElement;
    if (!p || p === document.body) return;
    const r = el.getBoundingClientRect(), pr = p.getBoundingClientRect();
    p.scrollTo({ top: p.scrollTop + (r.top - pr.top) - p.clientHeight / 2, behavior: smooth ? 'smooth' : 'auto' });
  };
  const LETTER = { mm: 'B', en: 'E', none: '–' };
  const fold = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/ṃ|ṁ/g, 'm').replace(/[ṅñṇ]/g, 'n').replace(/ṭ/g, 't').replace(/ḍ/g, 'd').replace(/ḷ/g, 'l');

  const HELP =
    '<h2>Help</h2><ol>' +
    '<li><div><b>Choose a text</b> on the left: pick it step by step, or type a few letters of its name in the search box and press Enter. <i>Dictionary</i> searches every Pali word and its meanings.</div></li>' +
    '<li><div><b>Pali</b>: tick the box to show the Pali, untick it to read only the translation. The dropdown under “Pali” chooses Myanmar or Roman letters.</div></li>' +
    '<li><div><b>Language</b>: Burmese, English (AI), or No translation. “(AI)” means the translation was made by AI from the Burmese.</div></li>' +
    '<li><div><b>P | B</b> puts Pali first. One click swaps it, so the translation comes first.</div></li>' +
    '<li><div><b>word / sentence / paragraph / page</b>: first <b>click the paragraph</b> you want to change, then choose where its translation goes: after each word, after each sentence, after the paragraph, or after the whole page.</div></li>' +
    '<li><div><b>Para ⇄ Page</b>: <i>Para</i> changes only the paragraph you clicked. Switch to <i>Page</i> to apply the setting throughout the page.</div></li>' +
    '<li><div><b>Pages</b>, on the right: ▲ previous page, ▼ next page, or the arrow keys ← →. Drag the slider to see which page you will reach; the page changes when you let go.</div></li>' +
    '<li><div><b>Click any word</b> for its meanings and notes. A small <sup class="nt">n</sup> marks a spelling note; a numbered <sup class="fn">1</sup> is a footnote, listed under the page.</div></li>' +
    '<li><div><b>Feedback</b>: found a mistake or have an idea? Send it to us; no login needed. To report a mistake in the text, click it: in <i>word</i> mode a word card offers the word; in <i>sentence</i> mode the word or its sentence (or click the sentence card); in <i>paragraph</i> and <i>page</i> mode, the paragraph or the page. What you clicked is copied into the form.</div></li></ol>';
  const GUIDE =
    '<h2>How to use the Nissaya reader</h2>' +
    '<p class="lead">A nissaya gives every Pali word with its meaning. This reader shows it one book page at a time.</p><ol>' +
    '<li><div><b>Left panel.</b> <i>Reader</i> lists the nissaya books; choose a text and it opens on the right. <i>Dictionary</i> searches every Pali word and its meanings.</div></li>' +
    '<li><div><b>Above the text.</b> Tick <span class="demo-p">Pali</span> to show the Pali with the translation, or untick it to read the translation alone. Choose the <span class="demo-t">language</span>: Burmese, English, or No translation.</div></li>' +
    '<li><div><b>The order switch</b> <span class="demo-p">P</span> | <span class="demo-t">B</span> puts Pali first. One click swaps it, so the translation comes first.</div></li>' +
    '<li><div><b>The translation follows</b> each <i>word</i>, each <i>sentence</i>, each <i>paragraph</i>, or the whole <i>page</i>: choose in the small dropdown.</div></li>' +
    '<li><div><b>Para ⇄ Page</b> decides how far these two settings reach. <i>Page</i>: the whole page changes. <i>Para</i>: click a paragraph first; only that paragraph changes. Greyed out when the translation follows the whole page.</div></li>' +
    '<li><div><b>Pages, on the right.</b> Use ▲ ▼ or the arrow keys ← →. Drag the slider to see which page you will reach; the page changes when you let go.</div></li>' +
    '<li><div><b>Click any word</b> for its meanings, notes and other places. A small <sup class="nt">n</sup> marks a spelling note; a numbered <sup class="fn">1</sup> is a footnote, listed under the page.</div></li></ol>';

  function init(cfg) {
    const KEY = 'nissaya-design-' + cfg.key;
    const DEF = { mode: 'reader', text: 'MN100A', page: 0, showPali: true, lang: 'mm', script: 'my',
      order: 'PT', place: 'word', scope: cfg.scopeDefault || 'page', paraSet: {}, sel: null, dictQ: '', fs: 18, recent: [] };
    let S;
    try { S = Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = Object.assign({}, DEF); }
    const save = () => {
      const r = (S.recent || []).filter(x => x.id !== S.text);
      r.unshift({ id: S.text, page: S.page, at: Date.now() }); S.recent = r.slice(0, 6);
      localStorage.setItem(KEY, JSON.stringify(S));
    };
    let T = TEXTS[S.text];
    if (S.page >= T.pages.length) S.page = 0;
    if (S.scope === 'paragraph' && S.sel == null) { const w0 = T.words.find(w => w.page === T.pages[S.page]); S.sel = w0 ? w0.para : null; }
    const applyFs = () => { const tx = $('text'); if (tx) tx.style.setProperty('--fs', S.fs + 'px'); };
    let flashWord = null;

    /* ---------------- settings helpers ---------------- */
    const pageWide = () => S.place === 'page';
    const eff = pid => (!pageWide() && S.paraSet[pid]) ? S.paraSet[pid] : { order: S.order, place: S.place };
    const tr = w => S.lang === 'mm' ? w.mm : S.lang === 'en' ? w.en : '';
    const pali = w => S.script === 'ro' ? w.roman : w.pali;
    const pcls = () => 'p' + (S.script === 'ro' ? ' ro' : ' my');
    const tcls = () => 't ' + (S.lang === 'mm' ? 'my' : 'en');

    function applySetting(field, value) {
      if (field === 'place' && value === 'page') {
        S.place = 'page'; S.paraSet = {}; S.scope = 'page';
      } else if (S.scope === 'paragraph' && S.sel != null && !pageWide()) {
        const cur = Object.assign({}, eff(S.sel));
        cur[field] = value;
        S.paraSet[S.sel] = cur;
      } else {
        S[field] = value; S.paraSet = {};
      }
      save(); render();
    }

    /* ---------------- controls ---------------- */
    function bindControls() {
      $$('tab').forEach(b => b.addEventListener('click', () => { S.mode = b.dataset.mode; save(); render(); }));
      const pc = $('pali'); if (pc) pc.addEventListener('change', () => { S.showPali = pc.checked; save(); render(); });
      const lg = $('lang'); if (lg) lg.addEventListener('change', () => { S.lang = lg.value; if (S.lang === 'none') S.showPali = true; save(); render(); });
      const sc = $('script'); if (sc) sc.addEventListener('change', () => { S.script = sc.value; save(); render(); });
      const ob = $('order'); if (ob) ob.addEventListener('click', () => { if (ob.disabled) return; applySetting('order', currentSettings().order === 'PT' ? 'TP' : 'PT'); });
      const pl = $('place'); if (pl) pl.addEventListener('change', () => {
        if (pl.value !== 'page' && pageWide()) { S.place = pl.value; S.paraSet = {}; S.scope = DEF.scope; if (S.scope === 'paragraph') S.sel = firstParaOnPage(); save(); render(); return; }
        applySetting('place', pl.value);
      });
      $$('scope-toggle').forEach(b => b.addEventListener('click', () => {
        if (b.disabled) return;
        S.scope = S.scope === 'page' ? 'paragraph' : 'page';
        if (S.scope === 'paragraph' && S.sel == null) S.sel = firstParaOnPage();
        save(); render();
      }));
      $$('scope-btn').forEach(b => b.addEventListener('click', () => {
        if (pageWide()) return;
        S.scope = b.dataset.v;
        if (S.scope === 'paragraph' && S.sel == null) S.sel = firstParaOnPage();
        save(); render();
      }));
      const pv = $('prev'), nx = $('next');
      if (pv) pv.addEventListener('click', () => go(S.page - 1));
      if (nx) nx.addEventListener('click', () => go(S.page + 1));
      const sl = $('slider'), bub = $('bubble');
      if (sl) {
        sl.addEventListener('input', () => {
          const v = +sl.value, d = v - S.page;
          if (bub) { bub.innerHTML = '<b>p. ' + T.pages[v] + '</b><span>' + (d === 0 ? 'this page' : (d > 0 ? '+' : '−') + Math.abs(d) + (Math.abs(d) === 1 ? ' page' : ' pages')) + '</span>'; bub.classList.add('show'); }
        });
        sl.addEventListener('change', () => { if (bub) bub.classList.remove('show'); go(+sl.value); });
      }
      document.addEventListener('keydown', e => {
        if (/INPUT|SELECT|TEXTAREA/.test((e.target.tagName || ''))) return;
        if (S.mode !== 'reader') return;
        if (e.key === 'ArrowRight' || e.key === 'PageDown') go(S.page + 1);
        if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(S.page - 1);
        if (e.key === 'Escape') hidePopup();
      });
      const q = $('dict-q');
      if (q) { q.value = S.dictQ || ''; q.addEventListener('input', () => { S.dictQ = q.value; save(); renderDictResults(); }); }
      // text size, focus mode, feedback
      $$('font-dec').forEach(b => b.addEventListener('click', () => { S.fs = Math.max(14, S.fs - 1); save(); applyFs(); }));
      $$('font-inc').forEach(b => b.addEventListener('click', () => { S.fs = Math.min(26, S.fs + 1); save(); applyFs(); }));
      $$('focus').forEach(b => b.addEventListener('click', () => { document.body.classList.toggle('focus'); b.classList.toggle('on', document.body.classList.contains('focus')); }));
      $$('feedback-open').forEach(b => b.addEventListener('click', () => openFeedback()));
      bindFeedback();
      // guide
      $$('guide-open').forEach(b => b.addEventListener('click', () => showGuide(true)));
      $$('guide-close').forEach(b => b.addEventListener('click', () => showGuide(false)));
      if (!localStorage.getItem(KEY + '-guide-seen')) showGuide(true);
      document.addEventListener('click', e => { if (!e.target.closest('[data-r="popup"]') && !e.target.closest('.w')) hidePopup(); });
    }

    function showGuide(on) {
      const g = $('guide'); if (!g) return;
      g.classList.toggle('show', on);
      if (!on) { const h = $('guide-hide'); if (!h || h.checked) localStorage.setItem(KEY + '-guide-seen', '1'); else localStorage.removeItem(KEY + '-guide-seen'); }
    }

    function currentSettings() { return (S.scope === 'paragraph' && S.sel != null) ? eff(S.sel) : { order: S.order, place: S.place }; }

    function syncControls() {
      $$('tab').forEach(b => b.classList.toggle('on', b.dataset.mode === S.mode));
      document.body.dataset.mode = S.mode;
      const none = S.lang === 'none';
      const pc = $('pali'); if (pc) { pc.checked = S.showPali || none; pc.disabled = none; pc.closest('label') && pc.closest('label').classList.toggle('disabled', none); }
      const lg = $('lang'); if (lg) lg.value = S.lang;
      const sc = $('script'); if (sc) { sc.value = S.script; sc.disabled = !(S.showPali || none); }
      const cs = currentSettings();
      const ob = $('order');
      if (ob) {
        const L = LETTER[S.lang];
        ob.innerHTML = cs.order === 'PT'
          ? '<span class="op">P</span><span class="bar">|</span><span class="ot">' + L + '</span>'
          : '<span class="ot">' + L + '</span><span class="bar">|</span><span class="op">P</span>';
        ob.disabled = none || !S.showPali;
        ob.title = cs.order === 'PT' ? 'Pali first — click to put the translation first' : 'Translation first — click to put Pali first';
      }
      const pl = $('place'); if (pl) { pl.value = cs.place; pl.disabled = none || !S.showPali; }
      const scopeOff = pageWide() || none || !S.showPali;
      $$('scope-btn').forEach(b => { b.classList.toggle('on', b.dataset.v === S.scope); b.disabled = scopeOff; });
      const sw = $('scope'); if (sw) sw.classList.toggle('disabled', scopeOff);
      $$('scope-toggle').forEach(b => {
        b.disabled = scopeOff;
        b.innerHTML = '<span class="sa' + (S.scope === 'paragraph' ? ' on' : '') + '">Para</span><span class="sx">⇄</span><span class="sa' + (S.scope === 'page' ? ' on' : '') + '">Page</span>';
        b.title = scopeOff ? (pageWide() ? 'Page translation always covers the whole page' : 'Not used when only one language shows')
          : S.scope === 'paragraph' ? 'Para: click a paragraph; only that paragraph changes. Click to switch to Page.' : 'Page: settings apply to the whole page. Click to switch to Para.';
      });
      const sh = $('scope-hint');
      if (sh) sh.textContent = scopeOff ? (pageWide() ? 'Whole-page translation always covers the page.' : 'Not used when only one language shows.')
        : S.scope === 'paragraph' ? 'Click a paragraph, then change the settings above: only that paragraph changes.' : 'Settings apply to every paragraph on the page.';
      // pager
      const sl = $('slider'); if (sl) { sl.max = T.pages.length - 1; sl.value = S.page; }
      const pvb = $('prev'), nxb = $('next');
      if (pvb) pvb.disabled = S.page <= 0;
      if (nxb) nxb.disabled = S.page >= T.pages.length - 1;
      $$('pagelabel').forEach(e => e.innerHTML = '<b>' + T.pages[S.page] + '</b><span>' + (S.page + 1) + ' / ' + T.pages.length + '</span>');
      $$('ticks').forEach(e => e.innerHTML = T.pages.map((p, i) => '<i class="' + (i === S.page ? 'on' : '') + '" title="p. ' + p + '"></i>').join(''));
    }

    function go(i) {
      if (i < 0 || i >= T.pages.length || i === S.page) { syncControls(); return; }
      S.page = i;
      if (S.scope === 'paragraph') S.sel = firstParaOnPage();
      save(); hidePopup(); render();
      const tx = $('text'); if (tx) tx.scrollTop = 0;
      const sc = $('scroll'); if (sc) sc.scrollTop = 0;
    }
    function firstParaOnPage() { const w = T.words.find(w => w.page === T.pages[S.page]); return w ? w.para : null; }

    /* ---------------- books ---------------- */
    function renderBooks() {
      const el = $('books'); if (!el) return;
      el.innerHTML = BOOKS.map(b => {
        if (b.items) {
          return '<div class="coll open"><div class="coll-h"><span class="coll-s">' + esc(b.short) + '</span>' + esc(b.name) + '</div><ol class="items">' +
            b.items.map(it => '<li class="item' + (it.id ? ' avail' : ' na') + (it.id === S.text ? ' on' : '') + '" data-id="' + (it.id || '') + '"><span class="n">' + it.n + '</span><span class="nm">' + esc(it.name) + '</span>' + (it.id ? '' : '') + '</li>').join('') + '</ol></div>';
        }
        return '<div class="coll"><div class="coll-h"><span class="coll-s">' + esc(b.short) + '</span>' + esc(b.name) + '<em>not in this demo</em></div></div>';
      }).join('');
      el.querySelectorAll('.item').forEach(li => li.addEventListener('click', () => {
        if (!li.dataset.id) { toast('Only MN 100 is loaded in this demo.'); return; }
        S.text = li.dataset.id; S.mode = 'reader'; save(); render();
      }));
      const on = el.querySelector('.item.on'); if (on && !renderBooks.done) { scrollToEl(on); renderBooks.done = true; }
    }

    /* ---------------- reader ---------------- */
    function groupPage() {
      const pageNo = T.pages[S.page];
      const paras = [];
      T.words.filter(w => w.page === pageNo).forEach(w => {
        let p = paras[paras.length - 1];
        if (!p || p.id !== w.para) { p = { id: w.para, sents: [] }; paras.push(p); }
        let s = p.sents[p.sents.length - 1];
        if (!s || s.id !== w.sent) { s = { id: w.sent, words: [] }; p.sents.push(s); }
        s.words.push(w);
      });
      return { pageNo, paras };
    }
    const sentWords = id => T.words.filter(w => w.sent === id);
    const paraWords = id => T.words.filter(w => w.para === id);

    let fnNums = {};
    function fnMark(piece) {
      const s = T.sentences[piece.id], all = sentWords(piece.id);
      if (!s.fn.length || piece.words[piece.words.length - 1].i !== all[all.length - 1].i) return '';
      return s.fn.map(f => '<sup class="fn" data-fn="' + f + '">' + fnNums[f] + '</sup>').join('');
    }
    function noteMark(w) { return (w.note && S.lang === 'mm') ? '<sup class="nt" title="Spelling note">n</sup>' : ''; }

    function wordToken(w, order) {
      const P = '<span class="' + pcls() + '">' + esc(pali(w)) + '</span>';
      let t = tr(w);
      const Tt = S.lang === 'none' ? '' : (t ? '<span class="' + tcls() + '">' + esc(t) + noteMark(w) + '</span>' : '<span class="t missing">—</span>');
      const parts = order === 'PT' ? P + Tt : Tt + P;
      return '<span class="w' + (flashWord === w.i ? ' flash' : '') + '" data-i="' + w.i + '">' + parts + '</span>';
    }
    function paliRun(words) { return words.map(w => '<span class="w" data-i="' + w.i + '"><span class="' + pcls() + '">' + esc(pali(w)) + '</span></span>').join(' '); }

    function sentTr(piece) {
      if (S.lang === 'mm') return { html: esc(piece.words.map(w => w.mm).join(' ')) };
      const s = T.sentences[piece.id], all = sentWords(piece.id);
      const last = all[all.length - 1];
      if (piece.words[piece.words.length - 1].i !== last.i) return { html: '<span class="cont">English for this sentence: on p. ' + last.page + ' →</span>', soft: true };
      if (s.en) return { html: esc(s.en) + (all[0].page !== T.pages[S.page] ? ' <span class="cont">(sentence began on p. ' + all[0].page + ')</span>' : '') };
      return { html: '<span class="missing">English not yet translated</span>', soft: true };
    }
    function trBlock(pieces, cls) {
      const items = pieces.map(sentTr);
      if (S.lang === 'en' && items.every(x => x.soft) && items.some(x => /not yet/.test(x.html))) return '<div class="tb ' + cls + ' ' + tcls() + '"><span class="missing">English not yet translated for this part.</span></div>';
      return '<div class="tb ' + cls + ' ' + tcls() + '">' + items.map(x => x.html).join(' ') + '</div>';
    }

    function renderReader() {
      const tx = $('text'); if (!tx) return;
      const { pageNo, paras } = groupPage();
      fnNums = {}; let k = 0;
      paras.forEach(p => p.sents.forEach(s => { const all = sentWords(s.id); if (s.words[s.words.length - 1].i === all[all.length - 1].i) T.sentences[s.id].fn.forEach(f => fnNums[f] = ++k); }));
      const onlyTr = !S.showPali && S.lang !== 'none';
      let html = '';
      const head = p => {
        const P = T.paragraphs[p.id], pw = paraWords(p.id);
        const began = pw[0].page < pageNo, goesOn = pw[pw.length - 1].page > pageNo;
        const custom = !pageWide() && S.paraSet[p.id] && !cfg.noOwnBadge;
        return { began, goesOn,
          badge: '<div class="ph"><span class="pn">' + (P.num ? '¶ ' + P.num : (P.kind === 'verse' ? 'verse' : '¶')) + '</span>' + (began ? '<span class="pc">continued from p. ' + (pageNo - 1) + '</span>' : '') + (custom ? '<span class="pcu">own settings</span>' : '') +
            ((cfg.mula === 'inline' || cfg.mula === 'drawer') && M() ? '<button class="mchip' + ((S.mulaOpen || []).includes(p.id) && cfg.mula === 'inline' ? ' on' : '') + '" data-mp="' + p.id + '" title="Show the Mūla text this paragraph explains">Mūla ' + rangeTxt(mulaRange(p.id)) + (cfg.mula === 'inline' ? ((S.mulaOpen || []).includes(p.id) ? ' ▴' : ' ▾') : ' ↗') + '</button>' : '') + '</div>' };
      };
      if (S.lang !== 'none' && pageWide() && !onlyTr) {
        const paliHtml = paras.map(p => { const h = head(p); return '<section class="para pw' + (T.paragraphs[p.id].kind === 'verse' ? ' verse' : '') + '" data-p="' + p.id + '">' + h.badge + '<div class="pb">' + p.sents.map(s => paliRun(s.words) + fnMark(s)).join(' ') + (h.goesOn ? ' <span class="more">…</span>' : '') + '</div></section>'; }).join('');
        const trHtml = '<section class="pagetr"><div class="ph"><span class="pn">Translation of page ' + pageNo + '</span></div>' + paras.map(p => trBlock(p.sents, 'tp')).join('') + '</section>';
        html = S.order === 'PT' ? paliHtml + trHtml : trHtml + paliHtml;
      } else {
        html = paras.map(p => {
          const h = head(p), P = T.paragraphs[p.id], e = eff(p.id);
          let body;
          if (onlyTr) body = trBlock(p.sents, 'solo');
          else if (S.lang === 'none') body = '<div class="pb">' + p.sents.map(s => paliRun(s.words) + fnMark(s)).join(' ') + '</div>';
          else if (e.place === 'word') body = '<div class="pb words">' + p.sents.map(s => s.words.map(w => wordToken(w, e.order)).join(' ') + fnMark(s)).join(' ') + '</div>';
          else if (e.place === 'sentence') body = p.sents.map(s => {
            const pb = '<div class="pb sp">' + paliRun(s.words) + fnMark(s) + '</div>', tb = trBlock([s], 'ts');
            return '<div class="sent' + (cfg.reportByMode !== undefined ? ' sbtn' : '') + '" data-s="' + s.id + '">' + (e.order === 'PT' ? pb + tb : tb + pb) + '</div>';
          }).join('');
          else { const pb = '<div class="pb">' + p.sents.map(s => paliRun(s.words) + fnMark(s)).join(' ') + '</div>', tb = trBlock(p.sents, 'tpar'); body = e.order === 'PT' ? pb + tb : tb + pb; }
          const sel = S.scope === 'paragraph' && !pageWide() && S.sel === p.id && S.showPali && S.lang !== 'none';
          let mula = '';
          if (cfg.mula === 'inline' && M()) { const r = mulaRange(p.id), open = (S.mulaOpen || []).includes(p.id);
            mula = open ? '<div class="mula-in"><div class="mi-h"><b>Mūla</b> ' + mulaTitle() + ' ' + rangeTxt(r) + '</div>' + mulaHtml(S.mulaAll === p.id ? r : [r[0], Math.min(r[1], r[0] + 1)], lemmasOf([p.id])) +
              (r[1] > r[0] + 1 && S.mulaAll !== p.id ? '<button class="mi-more" data-p="' + p.id + '">Show all ' + (r[1] - r[0] + 1) + ' Mūla paragraphs</button>' : '') + '</div>' : ''; }
          return '<section class="para' + (P.kind === 'verse' ? ' verse' : '') + (sel ? ' sel' : '') + '" data-p="' + p.id + '">' + h.badge + mula + body + (h.goesOn ? '<div class="goes">continues on p. ' + (pageNo + 1) + ' →</div>' : '') + '</section>';
        }).join('');
      }
      tx.innerHTML = '<div class="page-head"><span class="ptitle">' + (cfg.pageHeadPath ? placeOf(T.id) : esc(T.title)) + '</span><span class="pno">page ' + pageNo + '</span></div>' + html;
      tx.classList.toggle('interlinear', !!cfg.interlinear);
      tx.querySelectorAll('.para').forEach(sec => sec.addEventListener('click', () => {
        if (S.scope !== 'paragraph' || pageWide()) return;
        const id = +sec.dataset.p; if (S.sel !== id) { S.sel = id; save(); syncControls(); tx.querySelectorAll('.para').forEach(x => x.classList.toggle('sel', +x.dataset.p === id)); if (cfg.mula === 'side') renderMulaSide(groupPage().paras); }
      }));
      tx.querySelectorAll('.w').forEach(el => el.addEventListener('click', ev => { ev.stopPropagation(); const sec = el.closest('.para'); if (sec) sec.click(); showPopup(+el.dataset.i, el); if (cfg.mula === 'side') flashMula(T.words[+el.dataset.i]); }));
      tx.querySelectorAll('.sbtn').forEach(el => el.addEventListener('click', ev => { if (ev.target.closest('.w, .fn')) return; ev.stopPropagation(); const sec = el.closest('.para'); if (sec) sec.click(); showSentCard(+el.dataset.s, el.querySelector('.tb') || el); }));
      tx.querySelectorAll('.mchip').forEach(el => el.addEventListener('click', ev => {
        ev.stopPropagation(); const pid = +el.dataset.mp;
        if (cfg.mula === 'drawer') { openMulaDrawer(pid); return; }
        const o = new Set(S.mulaOpen || []); o.has(pid) ? o.delete(pid) : o.add(pid); S.mulaOpen = [...o]; save(); renderReader();
      }));
      tx.querySelectorAll('.mi-more').forEach(el => el.addEventListener('click', ev => { ev.stopPropagation(); S.mulaAll = +el.dataset.p; renderReader(); }));
      if (cfg.mula === 'side') renderMulaSide(paras);
      tx.querySelectorAll('.fn').forEach(el => el.addEventListener('click', ev => { ev.stopPropagation(); const n = $('notes'); const tgt = n && n.querySelector('[data-fnr="' + el.dataset.fn + '"]'); if (tgt) { scrollToEl(tgt, true); tgt.classList.add('flash'); setTimeout(() => tgt.classList.remove('flash'), 1600); } }));
      if (flashWord != null) { const f = tx.querySelector('.w.flash'); if (f) setTimeout(() => scrollToEl(f, true), 50); setTimeout(() => { tx.querySelectorAll('.w.flash').forEach(x => x.classList.remove('flash')); }, 2600); flashWord = null; }
      renderNotes(paras, pageNo);
      const ttl = $('title'); if (ttl) ttl.textContent = T.title;
      const sub = $('subtitle'); if (sub) sub.innerHTML = '<span class="my">' + esc(T.titleMy) + '</span> · Book pp. ' + T.pages[0] + '–' + T.pages[T.pages.length - 1];
    }

    function placeOf(id) {
      const C = window.NISSAYA_CATALOG; if (!C) return esc(T.title);
      const find = (list, path) => { for (const n of list) { const p = path.concat([n]); if (n.id === id) return p; if (n.c) { const r = find(n.c, p); if (r) return r; } } return null; };
      const p = find(C, []); if (!p) return esc(T.title);
      return p.slice(0, -1).filter(n => !/Piṭaka$/.test(n.t)).map(n => esc(n.t)).join(' <span class="sep">›</span> ');
    }
    function noteHtml(n) { return n.split('-').map((p, i) => i % 2 ? '<mark>' + esc(p) + '</mark>' : esc(p)).join(''); }
    function renderNotes(paras, pageNo) {
      const el = $('notes'); if (!el) return;
      const fns = Object.keys(fnNums).map(Number);
      const words = []; paras.forEach(p => p.sents.forEach(s => s.words.forEach(w => { if (w.note) words.push(w); })));
      let h = '';
      if (fns.length) h += '<div class="nsec"><h4>Footnotes</h4><ol>' + fns.map(f => '<li data-fnr="' + f + '"><b>' + fnNums[f] + '</b> ' + esc(T.footnotes[f].text) + '</li>').join('') + '</ol></div>';
      if (words.length) h += '<div class="nsec"><h4>Notes · modern spelling <span>(from the proofreaders)</span></h4><ul>' + words.map(w => '<li><span class="' + pcls() + '">' + esc(pali(w)) + '</span> <span class="t my">' + esc(w.mm) + '</span> → <span class="t my">' + noteHtml(w.note) + '</span></li>').join('') + '</ul></div>';
      if (S.lang === 'en' && T.englishNote) h += '<div class="nsec demo">' + esc(T.englishNote) + '</div>';
      el.innerHTML = h || '<div class="nsec empty">No footnotes or notes on page ' + pageNo + '.</div>';
    }

    /* ---------------- reporting a problem: the unit follows the translation mode ---------------- */
    // word mode: the word; sentence mode: the word or its sentence; paragraph mode: the paragraph; page mode: the page
    function reportUnits(w) {
      if (cfg.reportByMode === undefined) return cfg.wordReport ? ['word'] : [];
      if (S.lang === 'none') return ['word'];
      if (pageWide()) return ['page'];
      const pl = eff(w.para).place;
      return pl === 'sentence' ? ['word', 'sentence'] : pl === 'paragraph' ? ['paragraph'] : ['word'];
    }
    function reportButtons(w) {
      return reportUnits(w).map(u => '<button class="look report" data-rep="' + u + '">Report a problem with this ' + u + '</button>').join('');
    }
    const trOf = ws => S.lang === 'en' ? '' : ws.map(w => w.mm).join(' ');
    function aboutOf(unit, w) {
      const P = T.paragraphs[w.para];
      if (unit === 'word') return { tag: 'word “' + w.roman + '”', quote: pali(w) + (S.script === 'ro' ? '' : '  (' + w.roman + ')') + '\n' + (S.lang === 'en' && w.en ? w.en : w.mm) };
      if (unit === 'sentence') {
        const ws = sentWords(w.sent), st = T.sentences[w.sent];
        return { tag: 'sentence', quote: ws.map(pali).join(' ') + '\n' + (S.lang === 'en' ? (st.en || '') : trOf(ws)) };
      }
      if (unit === 'paragraph') {
        const ws = paraWords(w.para).map(pali);
        const short = ws.length <= 6 ? ws.join(' ') : ws.slice(0, 3).join(' ') + ' … ' + ws.slice(-3).join(' ');
        return { tag: 'paragraph ' + (P.num ? '¶ ' + P.num : '(no number)'), quote: short };
      }
      return { tag: 'page ' + w.page, quote: 'Page ' + w.page + ' of ' + T.title };
    }
    function reportOn(unit, w) { const a = aboutOf(unit, w); openFeedback(a.tag, a.quote); }
    function showSentCard(sid, anchor) {
      const pop = $('popup'); if (!pop) return;
      const ws = sentWords(sid), st = T.sentences[sid];
      pop.innerHTML = '<button class="x" aria-label="Close">×</button><div class="sc-h">Sentence ' + (sid + 1) + ' · ¶ ' + (T.paragraphs[ws[0].para].num || '') + '</div>' +
        '<div class="sc-p ' + pcls() + '">' + esc(ws.map(pali).join(' ')) + '</div>' +
        (S.lang === 'none' ? '' : '<div class="sc-t ' + tcls() + '">' + esc(S.lang === 'en' ? (st.en || '') : trOf(ws)) + '</div>') +
        '<button class="look report" data-rep="sentence">Report a problem with this sentence</button>';
      pop.classList.add('show');
      const r = anchor.getBoundingClientRect(), pw = 340;
      pop.style.width = pw + 'px';
      pop.style.left = Math.min(window.innerWidth - pw - 16, Math.max(12, r.left)) + 'px';
      let y = r.bottom + 8; if (y + 260 > window.innerHeight) y = Math.max(12, r.top - 270); pop.style.top = y + 'px';
      pop.querySelector('.x').onclick = hidePopup;
      pop.querySelector('[data-rep]').onclick = () => { hidePopup(); reportOn('sentence', ws[0]); };
    }

    /* ---------------- Mūla (the text the Aṭṭhakathā explains) ---------------- */
    // The Aṭṭhakathā paragraph numbers are the Mūla paragraph numbers they explain; a number covers the Mūla up to the next number.
    const M = () => T.mula;
    function mulaRange(pid) {
      const ps = T.paragraphs, m = M(); if (!m) return null;
      let a = null; for (let k = pid; k >= 0; k--) if (ps[k].num) { a = ps[k].num; break; }
      if (a == null) a = m.paras[0].num;
      let b = null; for (let k = pid + 1; k < ps.length; k++) if (ps[k].num && ps[k].num > a) { b = ps[k].num - 1; break; }
      if (b == null) b = m.paras[m.paras.length - 1].num;
      return [a, Math.max(a, b)];
    }
    const lfold = x => fold(x).replace(/[^a-z]/g, '');
    function lemmasOf(pids) {
      const set = new Set();
      pids.forEach(pid => (T.paragraphs[pid].pali || '').split(/[\s–—-]+/).forEach(tok => {
        let x = tok.replace(/[‘’“”"'().,;:!?…]/g, '');
        if (!/ti$/.test(x) || x.length < 5) return;
        x = x.slice(0, -2); if (/n$/.test(x)) x = x.slice(0, -1) + 'ṃ';
        const f = lfold(x); if (f.length >= 4) set.add(f);
      }));
      return set;
    }
    function mulaHtml(range, lemmas, hit) {
      const m = M(); if (!m) return '';
      const ro = S.script === 'ro';
      return m.paras.filter(p => p.num >= range[0] && p.num <= range[1]).map(p => '<div class="mp" data-mn="' + p.num + '"><span class="mn">' + p.num + '</span>' +
        p.ro.map((line, li) => {
          const rw = line.split(' '), mw = (ro ? line : p.my[li]).split(' ');
          return '<p>' + mw.map((x, k) => { const f = lfold(rw[k] || ''); const on = f && (lemmas.has(f) || (hit && f === hit)); return on ? '<mark class="lem' + (hit && f === hit ? ' hit' : '') + '">' + esc(x) + '</mark>' : esc(x); }).join(' ') + '</p>';
        }).join('') + '</div>').join('');
    }
    const rangeTxt = r => r[0] === r[1] ? '¶ ' + r[0] : '¶ ' + r[0] + '–' + r[1];
    const mulaTitle = () => '<span class="' + pcls() + '">' + esc(S.script === 'ro' ? M().title : M().titleMy) + '</span>';
    function wordStem(w) { let x = w.roman.replace(/[‘’“”"'().,;:!?…]/g, ''); if (/ti$/.test(x)) { x = x.slice(0, -2); if (/n$/.test(x)) x = x.slice(0, -1) + 'ṃ'; } return lfold(x); }
    // design M1: Mūla column beside the page, following the selected paragraph (or the whole page)
    function renderMulaSide(paras, hit) {
      const el = $('mula-side'); if (!el || !M()) return;
      const pids = (S.scope === 'paragraph' && !pageWide() && S.sel != null && paras.some(p => p.id === S.sel)) ? [S.sel] : paras.map(p => p.id);
      const rs = pids.map(mulaRange), range = [Math.min(...rs.map(r => r[0])), Math.max(...rs.map(r => r[1]))];
      el.innerHTML = '<div class="ms-h"><b>Mūla</b> ' + mulaTitle() + ' <span class="ms-r">' + rangeTxt(range) + '</span>' +
        '<div class="ms-sub">' + (pids.length === 1 ? 'for the paragraph you clicked' : 'for this page') + ' · <mark class="lem">marked</mark> = words the Aṭṭhakathā explains</div></div>' +
        '<div class="ms-b">' + mulaHtml(range, lemmasOf(pids), hit) + '</div>';
    }
    function flashMula(w) {
      renderMulaSide(groupPage().paras, wordStem(w));
      const el = $('mula-side'), h = el && el.querySelector('mark.hit'), b = el && el.querySelector('.ms-b');
      if (h && b) b.scrollTop = h.offsetTop - b.offsetTop - 60;
    }
    // design M3: drawer over the page, the whole sutta, scrolled to the place
    function openMulaDrawer(pid, w) {
      const d = $('mula-drawer'); if (!d || !M()) return;
      const r = mulaRange(pid), all = [M().paras[0].num, M().paras[M().paras.length - 1].num];
      const hit = w ? wordStem(w) : null;
      d.innerHTML = '<div class="md-h"><b>Mūla</b> ' + mulaTitle() + ' <span class="ms-r">this paragraph explains ' + rangeTxt(r) + '</span><button class="md-x" aria-label="Close">×</button></div>' +
        '<div class="md-b">' + mulaHtml(all, lemmasOf([pid]), hit) + '</div>';
      d.querySelectorAll('.mp').forEach(x => x.classList.toggle('inr', +x.dataset.mn >= r[0] && +x.dataset.mn <= r[1]));
      d.classList.add('show');
      d.querySelector('.md-x').onclick = () => d.classList.remove('show');
      const tgt = d.querySelector('mark.hit') || d.querySelector('.mp.inr');
      const b = d.querySelector('.md-b');
      if (tgt) setTimeout(() => { b.scrollTop = tgt.offsetTop - b.offsetTop - 30; }, 30);
      if (w && !d.querySelector('mark.hit')) toast('This word is not quoted in the Mūla; showing its paragraph.');
    }

    /* ---------------- popup ---------------- */
    function showPopup(i, anchor) {
      const pop = $('popup'); if (!pop) return;
      const w = T.words[i], P = T.paragraphs[w.para];
      const same = T.words.filter(x => x.pali === w.pali).length;
      pop.innerHTML = '<button class="x" aria-label="Close">×</button>' +
        '<div class="pp my">' + esc(w.pali) + '</div><div class="pr">' + esc(w.roman) + '</div>' +
        '<dl><dt>Burmese</dt><dd class="my">' + esc(w.mm) + '</dd><dt>English</dt><dd>' + (w.en ? esc(w.en) : '<span class="missing">not yet translated</span>') + '</dd>' +
        (w.note ? '<dt>Note</dt><dd class="my">modern spelling: ' + noteHtml(w.note) + '</dd>' : '') +
        '<dt>Where</dt><dd>p. ' + w.page + ' · ' + (P.num ? '¶ ' + P.num : 'paragraph') + ' · sentence ' + (w.sent + 1) + '</dd>' +
        '<dt>In this text</dt><dd>' + same + (same === 1 ? ' time' : ' times') + '</dd></dl>' +
        '<button class="look">Look up in the dictionary</button>' +
        (cfg.mula === 'drawer' ? '<button class="look mula-go">Show in the Mūla text</button>' : '') +
        reportButtons(w);
      pop.classList.add('show');
      pop.querySelectorAll('[data-rep]').forEach(b => b.onclick = () => { hidePopup(); reportOn(b.dataset.rep, w); });
      const mg = pop.querySelector('.mula-go'); if (mg) mg.onclick = () => { hidePopup(); openMulaDrawer(w.para, w); };
      const r = anchor.getBoundingClientRect(), pw = 300;
      let x = Math.min(window.innerWidth - pw - 16, Math.max(12, r.left));
      let y = r.bottom + 8; if (y + 280 > window.innerHeight) y = Math.max(12, r.top - 290);
      pop.style.left = x + 'px'; pop.style.top = y + 'px';
      pop.querySelector('.x').onclick = hidePopup;
      pop.querySelector('.look').onclick = () => { S.mode = 'dict'; S.dictQ = w.roman; const q = $('dict-q'); if (q) q.value = w.roman; save(); hidePopup(); render(); openEntry(keyOf(w)); };
    }
    function hidePopup() { const p = $('popup'); if (p) p.classList.remove('show'); }

    /* ---------------- dictionary ---------------- */
    const keyOf = w => fold(w.roman).replace(/[^a-z]/g, '');
    let DICT = null;
    function buildDict() {
      const m = new Map();
      Object.values(TEXTS).forEach(t => t.words.forEach(w => {
        if (w.pali.includes('(ပ)')) return;
        const k = keyOf(w); if (!k) return;
        if (!m.has(k)) m.set(k, { key: k, pali: w.pali, roman: w.roman, gl: new Map(), n: 0 });
        const e = m.get(k); e.n++;
        const gk = w.mm.replace(/[။\s]+$/g, '');
        if (!e.gl.has(gk)) e.gl.set(gk, { mm: gk, en: w.en, refs: [] });
        const g = e.gl.get(gk); if (!g.en && w.en) g.en = w.en; g.refs.push({ t: t.id, i: w.i, page: w.page });
      }));
      DICT = Array.from(m.values());
    }
    function search(q) {
      if (!DICT) buildDict();
      q = q.trim(); if (!q) return [];
      const fq = fold(q).replace(/[^a-zက-႟ ]/g, '');
      const res = [];
      DICT.forEach(e => {
        let score = 0;
        const fr = fold(e.roman);
        if (fq && fr.replace(/[^a-z]/g, '') === fq.replace(/ /g, '')) score = 100;
        else if (fq && fr.startsWith(fq)) score = 80;
        else if (fq && fr.includes(fq)) score = 60;
        else if (e.pali.includes(q)) score = 70;
        else for (const g of e.gl.values()) {
          if (g.mm.includes(q)) { score = 40; break; }
          if (g.en && fold(g.en).includes(fq) && fq.length > 1) { score = 35; break; }
        }
        if (score) res.push([score - e.roman.length / 100, e]);
      });
      return res.sort((a, b) => b[0] - a[0]).slice(0, 80).map(x => x[1]);
    }
    let openKey = null;
    function renderDictResults() {
      const el = $('dict-results'); if (!el) return;
      const r = search(S.dictQ || '');
      if (!S.dictQ) { el.innerHTML = '<div class="dhint">Type a Pali word (Roman or Myanmar script, diacritics optional), a Burmese word, or an English word.<br><br>Try: <a data-q="brahmana">brahmana</a> · <a data-q="sakkara">sakkāra</a> · <a data-q="ပုဏ္ဏား">ပုဏ္ဏား</a> · <a data-q="gift">gift</a></div>'; }
      else if (!r.length) el.innerHTML = '<div class="dhint">Nothing found for “' + esc(S.dictQ) + '”.</div>';
      else el.innerHTML = '<div class="dcount">' + r.length + (r.length === 80 ? '+' : '') + ' entries</div>' + r.map(e => '<div class="dres' + (e.key === openKey ? ' on' : '') + '" data-k="' + e.key + '"><span class="' + pcls() + '">' + esc(S.script === 'ro' ? e.roman : e.pali) + '</span><span class="dsub">' + esc(S.script === 'ro' ? e.pali : e.roman) + '</span><span class="dgl my">' + esc(Array.from(e.gl.values())[0].mm) + '</span></div>').join('');
      el.querySelectorAll('[data-q]').forEach(a => a.addEventListener('click', () => { S.dictQ = a.dataset.q; const q = $('dict-q'); if (q) q.value = S.dictQ; save(); renderDictResults(); }));
      el.querySelectorAll('.dres').forEach(d => d.addEventListener('click', () => openEntry(d.dataset.k)));
      if (!openKey && r.length) openEntry(r[0].key, true);
    }
    function openEntry(k, quiet) {
      if (!DICT) buildDict();
      const e = DICT.find(x => x.key === k); if (!e) return;
      openKey = k;
      document.querySelectorAll('.dres').forEach(d => d.classList.toggle('on', d.dataset.k === k));
      const v = $('dict-view'); if (!v) return;
      v.innerHTML = '<div class="de"><div class="de-h"><div class="pp my">' + esc(e.pali) + '</div><div class="pr">' + esc(e.roman) + '</div><div class="de-n">' + e.n + (e.n === 1 ? ' occurrence' : ' occurrences') + ' in the loaded nissaya</div></div>' +
        Array.from(e.gl.values()).map((g, j) => '<div class="de-g"><div class="de-num">' + (j + 1) + '</div><div><div class="t my">' + esc(g.mm) + '</div>' + (g.en ? '<div class="t en">' + esc(g.en) + '</div>' : '<div class="missing">English not yet translated</div>') +
          '<div class="refs">' + g.refs.map(r => '<a data-i="' + r.i + '" data-t="' + r.t + '">MN 100 · p. ' + r.page + '</a>').join('') + '</div></div></div>').join('') +
        '<p class="de-foot">This dictionary is built from the nissaya’s own word-by-word glosses, so every meaning comes with the place it is used. Demo: MN 100 only.</p></div>';
      v.querySelectorAll('.refs a').forEach(a => a.addEventListener('click', () => {
        const w = TEXTS[a.dataset.t].words[+a.dataset.i];
        S.text = a.dataset.t; T = TEXTS[S.text]; S.mode = 'reader'; S.page = T.pages.indexOf(w.page); flashWord = w.i; save(); render();
      }));
    }

    /* ---------------- toast ---------------- */
    function toast(msg) { const t = $('toast'); if (!t) return; t.textContent = msg; t.classList.add('show'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), 2200); }

    /* ---------------- feedback ---------------- */
    // Set cfg.feedbackEndpoint to the Google Apps Script web-app URL (build/feedback_apps_script.gs) to send for real.
    let fbExtra = '';
    function whereReading() { return T.title + ' · p. ' + T.pages[S.page] + (fbExtra ? ' · ' + fbExtra : ''); }
    let fbAbout = '';
    function openFeedback(extra, about) {
      const f = $('feedback'); if (!f) return;
      fbExtra = extra || ''; fbAbout = about || '';
      const ab = $('fb-about');
      if (ab) { ab.hidden = !fbAbout; ab.innerHTML = fbAbout ? '<div class="fa-h">About this ' + esc(fbExtra.split(' ')[0]) + ' <button type="button" class="fa-x" title="Remove">×</button></div><div class="fa-q ' + pcls() + '">' + esc(fbAbout).replace(/\n/g, '<br><span class="' + tcls() + '">') + (fbAbout.includes('\n') ? '</span>' : '') + '</div>' : '';
        const x = ab.querySelector('.fa-x'); if (x) x.onclick = () => { fbAbout = ''; fbExtra = ''; ab.hidden = true; const c = $('fb-ctx-text'); if (c) c.textContent = whereReading(); }; }
      const ctx = $('fb-ctx-text'); if (ctx) ctx.textContent = whereReading();
      const st = $('fb-status'); if (st) { st.textContent = ''; st.className = ''; }
      f.classList.add('show');
      const n = $('fb-name'); if (n) setTimeout(() => (n.value ? $('fb-msg') : n).focus(), 30);
    }
    function bindFeedback() {
      const f = $('feedback'); if (!f) return;
      const msg = $('fb-msg'), cnt = $('fb-count');
      const upd = () => { if (cnt) cnt.textContent = msg.value.length + ' / 3000'; };
      if (msg) { msg.maxLength = 3000; msg.addEventListener('input', upd); upd(); }
      $$('fb-close').forEach(b => b.addEventListener('click', () => f.classList.remove('show')));
      f.addEventListener('click', e => { if (e.target === f) f.classList.remove('show'); });
      const opened = Date.now();
      const form = $('fb-form');
      if (form) form.addEventListener('submit', async e => {
        e.preventDefault();
        const st = $('fb-status');
        const name = $('fb-name').value.trim(), email = $('fb-email').value.trim(), text = msg.value.trim();
        const hp = $('fb-hp') ? $('fb-hp').value : '';
        if (!name) { st.textContent = 'Please write a name (any name is fine).'; st.className = 'err'; $('fb-name').focus(); return; }
        if (!text) { st.textContent = 'Please write a message.'; st.className = 'err'; msg.focus(); return; }
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { st.textContent = 'This email address looks incomplete. Leave it empty if you do not need a reply.'; st.className = 'err'; return; }
        if (hp || Date.now() - opened < 2500) { st.textContent = 'Thank you.'; return; } // quiet spam trap
        const incl = $('fb-ctx'); const where = (!incl || incl.checked) ? whereReading() : '';
        const data = { name, email, message: text, where, about: (!incl || incl.checked) ? fbAbout : '', page: location.pathname.split('/').pop(), sentAt: new Date().toISOString() };
        const box = JSON.parse(localStorage.getItem('nissaya-feedback-sent') || '[]'); box.push(data); localStorage.setItem('nissaya-feedback-sent', JSON.stringify(box.slice(-20)));
        if (cfg.feedbackEndpoint) {
          st.textContent = 'Sending…'; st.className = '';
          try {
            await fetch(cfg.feedbackEndpoint, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(data) });
            st.textContent = 'Thank you! Your message was sent.'; st.className = 'ok'; msg.value = ''; upd();
          } catch (err) { st.textContent = 'Could not send just now. Please try again later.'; st.className = 'err'; }
        } else {
          const body = encodeURIComponent(text + '\n\n— ' + name + (email ? ' <' + email + '>' : '') + (where ? '\nReading: ' + where : '') + (data.about ? '\nAbout:\n' + data.about : ''));
          st.innerHTML = 'Demo page: the form is not connected yet, so nothing was sent. When it is, messages go to help@aidbuddhism.com. <a href="mailto:help@aidbuddhism.com?subject=' + encodeURIComponent('Nissaya Reader feedback') + '&body=' + body + '">Send it with my email program instead</a>';
          st.className = 'ok';
        }
      });
    }

    function openText(id, page) {
      if (!TEXTS[id]) { toast('This text is transcribed but not yet in the reader.'); return false; }
      S.text = id; T = TEXTS[id]; S.mode = 'reader';
      S.page = page != null ? Math.min(page, T.pages.length - 1) : 0;
      S.paraSet = {}; if (S.scope === 'paragraph') S.sel = firstParaOnPage();
      save(); render(); return true;
    }

    function render() {
      T = TEXTS[S.text];
      syncControls(); renderBooks(); applyFs();
      if (cfg.onRender) cfg.onRender(S);
      if (S.mode === 'reader') renderReader(); else { renderDictResults(); if (openKey) openEntry(openKey, true); else { const v = $('dict-view'); if (v && !v.innerHTML.trim()) v.innerHTML = '<div class="dhint big">Search on the left. Click an entry to see every meaning and where it appears; click a place to open it in the reader.</div>'; } }
    }

    const gb = $('guide-body');
    if (gb && !gb.innerHTML.trim()) gb.innerHTML = cfg.help ? HELP : GUIDE;
    bindControls();
    render();
    return { state: S, render, openText, openFeedback, toast };
  }

  window.NissayaReader = { init };
})();
