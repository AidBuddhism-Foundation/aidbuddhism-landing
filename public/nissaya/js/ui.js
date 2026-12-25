/* Interface language of the Nissaya Reader.
   The interface is written in English. When a reader chooses another interface language (Set L/C), the page loads
   i18n/<lang>.js first, which fills window.NISSAYA_UI = { lang, s: { "English text": "translation", ... } }.
   A key may hold placeholders {1}, {2} … for numbers or names: "continued from p. {1}".
   This file then puts the translations in place of the English, also in everything the reader draws later.
   The texts themselves (Pali, Burmese, the translations of the text) and the project pages are never touched. */
(function () {
  'use strict';
  const D = window.NISSAYA_UI || null;
  // never translated: the text, its translations, notes and the Pali/Burmese anywhere
  const SKIP = '.w,.tb,.pw-s,.pw-pali,.pw-en,.pn-nis,.nsec li,.pnotes .fn-en,.pnotes .fn-mm,.pnotes .nw,span[class^="lg-"],.subview,.notr,.my,.p,.sc,.ro,.pp,.pr,dd[class^="lg-"],dd.my,[data-r="title"],[data-r="subtitle"],' +
    '.sh-sn,.sh-h,[data-r="dict-results"],.de-g,.de-n,.de-h,.dmain-pali,script,style,textarea,[data-r="fb-ctx-text"],.ph .pn,[data-r="tips"] .my';
  const ATTRS = ['title', 'placeholder', 'aria-label'];
  let exact = null, pats = [];
  /* Msg 37 (agent voices, slow old computers): tr() is asked for the same strings again and again (every redraw); the
     answers are kept, and prepare() (thousands of patterns) runs once instead of on every call of NissayaUI.tr. Measured
     with the CPU 4 times slower: the first dictionary search spent 1.7 s in prepare(), now about 1 ms. */
  let memo = new Map();

  function prepare() {
    exact = {}; pats = []; memo = new Map();
    Object.keys(D.s).forEach(k => {
      if (/\{\d\}/.test(k)) {
        const names = [];
        const rx = k.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\\?\{(\d)\\?\}/g, (_, n) => { names.push(n); return '(.+?)'; });
        pats.push([new RegExp('^' + rx + '$'), names, D.s[k]]);
      } else exact[k] = D.s[k];
    });
    pats.sort((a, b) => b[0].source.length - a[0].source.length);        // the most specific pattern first
  }
  function tr(en) {
    if (memo.has(en)) return memo.get(en);
    const r = tr0(en); if (memo.size < 20000) memo.set(en, r); return r;
  }
  function tr0(en) {
    const t = en.trim(); if (!t || !/[A-Za-z]/.test(t)) return null;
    let out = exact[t];
    if (out == null) {
      for (const [rx, names, val] of pats) {
        const m = t.match(rx); if (!m) continue;
        out = val; names.forEach((n, i) => { out = out.split('{' + n + '}').join(tr(m[i + 1]) || m[i + 1]); });
        break;
      }
    }
    if (out == null) {                                   // "Expanding on ·": translate the words, keep the mark
      const m = t.match(/^(.*?[A-Za-z].*?)(\s*[·:])$/); if (!m) return null;
      const inner = tr(m[1]); if (inner == null) return null; out = inner.trim() + m[2];
    }
    const lead = en.match(/^\s*/)[0], tail = en.match(/\s*$/)[0];
    return lead + out + tail;
  }
  const skipped = el => !!(el && el.closest && el.closest(SKIP));
  function doText(n) {
    if (n.__done === n.nodeValue) return;
    const t = tr(n.nodeValue); if (t != null) n.nodeValue = t;
    n.__done = n.nodeValue;
  }
  function doAttrs(el) {
    ATTRS.forEach(a => {
      const v = el.getAttribute && el.getAttribute(a); if (!v || (el.__attr && el.__attr[a] === v)) return;
      const t = tr(v); (el.__attr = el.__attr || {})[a] = t != null ? t : v;
      if (t != null) el.setAttribute(a, t);
    });
  }
  function walk(root) {
    if (root.nodeType === 3) { if (!skipped(root.parentElement)) doText(root); return; }
    if (root.nodeType !== 1 || skipped(root)) return;
    doAttrs(root);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: n => n.nodeType === 1 && n.matches(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    for (let n = w.nextNode(); n; n = w.nextNode()) { if (n.nodeType === 3) doText(n); else doAttrs(n); }
  }
  function start() {
    if (!D || !D.s) return;
    prepare();
    document.documentElement.lang = D.lang || 'en';
    document.body.classList.add('ui-' + (D.lang || 'en'));
    walk(document.body);
    new MutationObserver(list => list.forEach(m => {
      if (m.type === 'attributes') { if (!skipped(m.target)) doAttrs(m.target); return; }
      m.addedNodes.forEach(n => walk(n));
      if (m.type === 'characterData' && !skipped(m.target.parentElement)) doText(m.target);
    })).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  window.NissayaUI = { start, skip: SKIP, attrs: ATTRS, tr: s => (D ? (exact || prepare(), tr(s)) : null) };
})();
