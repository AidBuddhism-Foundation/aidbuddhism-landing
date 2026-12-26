/* Msg 37 (pali-audio, 25 Dec 2026): pre-made Pāḷi audio (Piper pratham + Dhamma.Gift's Pāḷi rules) for the read-aloud.
   Jansen's decision (25 Dec, question 5): the male "Hindi, final a held" voice stays the default Pāḷi voice; these clips are
   the FALLBACK for devices that have no Hindi voice (many Android phones), on by default for that case only. reader6.js
   loads this file only then (or with ?clips=1 / localStorage "nissaya-clips" = "1" for a test on any device), and only uses
   it for a part whose page index exists on Hugging Face: a part without one keeps the reading it had before.

   Storage (scales to the Sutta Piṭaka: Hugging Face recommends fewer than 100,000 files per repository and fewer than
   10,000 per folder): ONE audio file per printed page, not one per run.
   - <base><textId>.json = the part's page index: { v: 2, voice, rate, pad, pages: { pg: [ms, opusBytes, m4aBytes, sig] },
     clips: { key: [[pg, startMs, endMs], ...] } };
   - <base><textId>/<pg>.opus (Opus 24 kbps, Ogg) or .m4a (AAC, for Safari without Opus): the page's Pāḷi runs in reading
     order, with pad (0.35 s) of silence around each;
   - key(text) = 'p' + 16 hex digits (two FNV-1a 32-bit hashes) of the normalised run (NFC, lower case, ṁ -> ṃ, spaces
     collapsed): a changed text has another key, so old audio is never played for new words.
   A run is played by seeking one audio element to its start and pausing it at its end (the silence around the run takes
   up the browser's timing steps). No entry, an error, or nothing playing within 3 s: the caller reads the run with the
   live voice. Made by build/review/msg37/pali-audio/page_jobs.js (keys per page, node) and
   build/speech/piper/code/make_pages.py (audio). The pratham voice's training data is CC BY-NC-SA 4.0: non-commercial. */
(function (root) {
  'use strict';
  const norm = t => String(t || '').normalize('NFC').toLowerCase().replace(/ṁ/g, 'ṃ').replace(/\u200b/g, '').replace(/\s+/g, ' ').trim();
  function fnv(s, h) {
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return ('0000000' + (h >>> 0).toString(16)).slice(-8);
  }
  const key = t => { const n = norm(t); return n ? 'p' + fnv(n, 2166136261) + fnv(n + '\u0001', 2166136261 ^ 0x5bd1e995) : ''; };

  const M = {};                                                    // textId -> page index, or false (none on the server)
  const asked = {};                                                // textId -> Promise of the index
  let fmt = null, el = null, cur = null;
  const warm = new Set();                                          // page files already asked for (prefetch)
  const bad = new Set();                                           // page files that did not load: the live voice at once
  function format() {
    if (fmt) return fmt;
    try {
      const a = document.createElement('audio');
      fmt = a.canPlayType('audio/ogg; codecs="opus"') ? 'opus' : a.canPlayType('audio/mp4; codecs="mp4a.40.2"') ? 'm4a' : 'opus';
    } catch (e) { fmt = 'opus'; }
    return fmt;
  }
  const abs = u => { try { return typeof location !== 'undefined' ? new URL(u, location.href).href : u; } catch (e) { return u; } };   // compared with el.src
  const url = (textId, pg) => abs(API.base + encodeURIComponent(textId) + '/' + encodeURIComponent(String(pg)) + '.' + format());
  function load(textId) {
    if (!textId) return Promise.resolve(null);
    if (M[textId] !== undefined) return Promise.resolve(M[textId] || null);
    if (asked[textId]) return asked[textId];
    if (typeof fetch !== 'function') return Promise.resolve(null);
    return (asked[textId] = fetch(API.base + encodeURIComponent(textId) + '.json', { cache: 'force-cache' })
      .then(r => r.ok ? r.json() : null).catch(() => null)
      .then(m => { M[textId] = m && m.v === 2 && m.clips && m.pages && Object.keys(m.clips).length ? m : false; delete asked[textId]; return M[textId] || null; }));
  }
  const ready = textId => !!M[textId];                             // the part has a page index with runs
  /* where a run is: { key, textId, pg, s, e } (seconds). The current part and page first, then the page file already in
     the audio element, then the first page that has it */
  function has(text) {
    const k = key(text); if (!k) return null;
    const ids = Object.keys(M).filter(id => M[id]);
    if (API.textId && M[API.textId]) ids.sort((a, b) => (b === API.textId) - (a === API.textId));
    for (const id of ids) {
      const segs = M[id].clips[k]; if (!segs || !segs.length) continue;
      const inEl = el && el.src ? segs.find(x => el.src === url(id, x[0])) : null;
      const seg = (id === API.textId && segs.find(x => String(x[0]) === String(API.page))) || inEl || segs[0];
      return { key: k, textId: id, pg: seg[0], s: seg[1] / 1000, e: seg[2] / 1000 };
    }
    return null;
  }
  /* the live-voice form of a run: every Pāḷi word as "Hindi, final a held", as plan() would have written it */
  function live(text) {
    const P = root.PaliSpeech;
    return P && P.hifihe ? String(text).replace(/[\p{L}\p{M}]+/gu, w => P.hifihe(w)) : String(text);
  }
  function prefetch(text) {                                        // the next run's page file into the browser's cache
    const h = has(text); if (!h || typeof fetch !== 'function') return;
    const u = url(h.textId, h.pg);
    if (warm.has(u) || (el && el.src === u)) return;
    warm.add(u); fetch(u, { cache: 'force-cache' }).catch(() => warm.delete(u));
  }
  function audio() { if (!el) { el = new Audio(); el.preload = 'auto'; } return el; }
  /* iPhone: audio may play only after a tap; reader6.js calls unlock() from the tap that starts the reading */
  function unlock() {
    try { const a = audio(); if (a.src && !/^data:/.test(a.src)) return; a.muted = true; a.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA='; const p = a.play(); if (p && p.catch) p.catch(() => {}); a.muted = false; } catch (e) {}
  }
  /* play one run. cb: { rate, onstart, onend, onfail }. onfail = no entry, an error, or nothing playing within API.timeout
     ms (the caller then speaks the run with the live voice). Returns { stop } */
  function play(text, cb) {
    cb = cb || {};
    const h = has(text);
    if (!h) { if (cb.onfail) setTimeout(() => cb.onfail('none'), 0); return { stop() {} }; }
    stop();
    if (bad.has(url(h.textId, h.pg))) { if (cb.onfail) setTimeout(() => cb.onfail('bad'), 0); return { stop() {} }; }
    const a = audio(), src = url(h.textId, h.pg), from = Math.max(0, h.s - API.lead), to = h.e + API.tail;
    let state = 0, timer = 0, tick = 0, guard = 0;                 // 0 waiting, 1 playing, 2 done
    const off = () => { a.removeEventListener('playing', onPlaying); a.removeEventListener('timeupdate', check); a.removeEventListener('ended', onEnded); a.removeEventListener('error', onError); a.removeEventListener('loadedmetadata', go); };
    const done = (fn, why) => {
      if (state === 2) return; state = 2; clearTimeout(timer); clearTimeout(guard); clearInterval(tick); off();
      if ((why === 'timeout' || why === 'error') && a.readyState < 1) bad.add(src);   // the file itself did not load
      if (cur && cur.a === a) cur = null; if (fn) fn(why);
    };
    const started = () => { if (state !== 0) return; state = 1; clearTimeout(timer); if (cb.onstart) cb.onstart();
      guard = setTimeout(() => { try { a.pause(); } catch (e) {} done(cb.onfail, 'stalled'); }, ((to - from) / (cb.rate || 1) + 6) * 1000); };
    function check() {
      const t = a.currentTime;
      if (state === 0 && !a.paused && t > from + 0.02 && t < to) started();
      if (state === 1 && t >= to) { try { a.pause(); } catch (e) {} done(cb.onend); }
    }
    function onPlaying() { if (a.currentTime >= from - 0.25) started(); }
    function onEnded() { if (state === 0) started(); done(cb.onend); }  // the last run of a page ends with the file
    function onError() { done(cb.onfail, 'error'); }
    function go() {
      if (state === 2) return;
      try { a.currentTime = from; } catch (e) {}
      try { a.playbackRate = cb.rate || 1; a.defaultPlaybackRate = cb.rate || 1; if ('preservesPitch' in a) a.preservesPitch = true; } catch (e) {}
      try { const p = a.play(); if (p && p.catch) p.catch(() => done(cb.onfail, 'blocked')); } catch (e) { done(cb.onfail, 'error'); }
    }
    a.addEventListener('playing', onPlaying); a.addEventListener('timeupdate', check); a.addEventListener('ended', onEnded); a.addEventListener('error', onError);
    tick = setInterval(check, 25);
    timer = setTimeout(() => { if (state === 0) { try { a.pause(); } catch (e) {} done(cb.onfail, 'timeout'); } }, API.timeout);
    cur = { a, stop: () => { try { a.pause(); } catch (e) {} done(null); } };
    if (a.src !== src) { a.src = src; a.addEventListener('loadedmetadata', go); }
    else if (a.readyState >= 1) go();
    else a.addEventListener('loadedmetadata', go);
    return cur;
  }
  function stop() { if (cur) cur.stop(); }

  const API = {
    base: 'https://huggingface.co/datasets/AidBuddhism/vmc-audio/resolve/main/pali/pratham/pages/',
    timeout: 3000, lead: 0.03, tail: 0.06,
    textId: null, page: null,                                      // set by reader6.js: the part and printed page being read
    norm, key, load, ready, has, live, play, stop, prefetch, unlock, format, url, manifests: M,
    version: '2026-12-25 msg37 pages'
  };
  root.PaliClips = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
