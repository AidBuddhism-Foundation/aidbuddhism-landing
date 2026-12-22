/* Pali in 14 scripts, converted letter by letter from the Roman Pali (no AI involved).
   PaliScript.convert(roman, code) -> text; codes: ro, my (Myanmar comes from the book itself), bn, cy, dv, gu, gm, kn, km, ml, si, te, th, tb.
   Rules: inherent a; consonant clusters with the script's virama (Khmer: coeng, Tibetan: subjoined letters, Thai: phinthu). */
(function () {
  'use strict';
  const SCRIPTS = [  // shown in this order in the Pali menu (alphabetical by English name)
    ['bn', 'Bengali'], ['cy', 'Cyrillic'], ['dv', 'Devanagari'], ['gu', 'Gujarati'], ['gm', 'Gurmukhi'], ['kn', 'Kannada'], ['km', 'Khmer'],
    ['ml', 'Malayalam'], ['my', 'Myanmar'], ['ro', 'Roman'], ['si', 'Sinhala'], ['te', 'Telugu'], ['th', 'Thai'], ['tb', 'Tibetan']];
  const CONS = ['kh', 'gh', 'ch', 'jh', 'ṭh', 'ḍh', 'th', 'dh', 'ph', 'bh', 'k', 'g', 'ṅ', 'c', 'j', 'ñ', 'ṭ', 'ḍ', 'ṇ', 't', 'd', 'n', 'p', 'b', 'm', 'y', 'r', 'l', 'ḷ', 'v', 's', 'h'];
  const VOW = ['ā', 'ī', 'ū', 'a', 'i', 'u', 'e', 'o'];
  // Devanagari, and the Indic blocks at a fixed distance from it
  const DV = { k: 0x915, kh: 0x916, g: 0x917, gh: 0x918, 'ṅ': 0x919, c: 0x91A, ch: 0x91B, j: 0x91C, jh: 0x91D, 'ñ': 0x91E, 'ṭ': 0x91F, 'ṭh': 0x920, 'ḍ': 0x921, 'ḍh': 0x922, 'ṇ': 0x923,
    t: 0x924, th: 0x925, d: 0x926, dh: 0x927, n: 0x928, p: 0x92A, ph: 0x92B, b: 0x92C, bh: 0x92D, m: 0x92E, y: 0x92F, r: 0x930, l: 0x932, 'ḷ': 0x933, v: 0x935, s: 0x938, h: 0x939 };
  const DVI = { a: 0x905, 'ā': 0x906, i: 0x907, 'ī': 0x908, u: 0x909, 'ū': 0x90A, e: 0x90F, o: 0x913 };
  const DVS = { 'ā': 0x93E, i: 0x93F, 'ī': 0x940, u: 0x941, 'ū': 0x942, e: 0x947, o: 0x94B };
  const OFF = { dv: 0, bn: 0x80, gm: 0x100, gu: 0x180, te: 0x300, kn: 0x380, ml: 0x400 };
  const FIX = { bn: { v: 0x9AC, 'ḷ': 0x9B2 } };         // Bengali has no v and no ḷa: ব, ল
  const ch = c => String.fromCharCode(c);
  function indic(code) {
    const o = OFF[code], f = FIX[code] || {};
    const C = {}, I = {}, S = {};
    for (const k in DV) C[k] = ch(f[k] || DV[k] + o);
    for (const k in DVI) I[k] = ch(DVI[k] + o);
    for (const k in DVS) S[k] = ch(DVS[k] + o);
    return { C, I, S, vir: ch(0x94D + o), anu: ch(0x902 + o) };
  }
  const T = {};
  ['dv', 'bn', 'gm', 'gu', 'te', 'kn', 'ml'].forEach(c => T[c] = indic(c));
  const tab = (cons, ind, sig, vir, anu, extra) => Object.assign({ C: zip(CONS_ORDER, cons), I: zip(VOW_ORDER, ind), S: zip(VOW_ORDER.slice(1), sig), vir, anu }, extra || {});
  const CONS_ORDER = ['k', 'kh', 'g', 'gh', 'ṅ', 'c', 'ch', 'j', 'jh', 'ñ', 'ṭ', 'ṭh', 'ḍ', 'ḍh', 'ṇ', 't', 'th', 'd', 'dh', 'n', 'p', 'ph', 'b', 'bh', 'm', 'y', 'r', 'l', 'ḷ', 'v', 's', 'h'];
  const VOW_ORDER = ['a', 'ā', 'i', 'ī', 'u', 'ū', 'e', 'o'];
  function zip(keys, str) { const a = Array.from(str), o = {}; keys.forEach((k, i) => o[k] = a[i]); return o; }
  T.si = tab('කඛගඝඞචඡජඣඤටඨඩඪණතථදධනපඵබභමයරලළවසහ', 'අආඉඊඋඌඑඔ', ['ා', 'ි', 'ී', 'ු', 'ූ', 'ෙ', 'ො'], '්', 'ං');
  T.th = tab('กขคฆงจฉชฌญฏฐฑฒณตถทธนปผพภมยรลฬวสห', '', ['า', 'ิ', 'ี', 'ุ', 'ู', 'เ', 'โ'], 'ฺ', 'ํ', { pre: { e: 'เ', o: 'โ' }, ind0: 'อ' });
  T.km = tab('កខគឃងចឆជឈញដឋឌឍណតថទធនបផពភមយរលឡវសហ', 'អអាឥឦឧឩឯឱ', ['ា', 'ិ', 'ី', 'ុ', 'ូ', 'េ', 'ោ'], '្', 'ំ', { join: true });
  T.km.I = { a: 'អ', 'ā': 'អា', i: 'ឥ', 'ī': 'ឦ', u: 'ឧ', 'ū': 'ឩ', e: 'ឯ', o: 'ឱ' };
  T.tb = tab('ཀཁགགྷངཙཚཛཛྷཉཊཋཌཌྷཎཏཐདདྷནཔཕབབྷམཡརལལ༹ཝསཧ', '', ['ཱ', 'ི', 'ཱི', 'ུ', 'ཱུ', 'ེ', 'ོ'], '྄', 'ཾ', { sub: true, ind0: 'ཨ' });
  // Tibetan letters can be two code points (gh = ག + ྷ): rebuild the table by hand
  T.tb.C = { k: 'ཀ', kh: 'ཁ', g: 'ག', gh: 'གྷ', 'ṅ': 'ང', c: 'ཙ', ch: 'ཚ', j: 'ཛ', jh: 'ཛྷ', 'ñ': 'ཉ', 'ṭ': 'ཊ', 'ṭh': 'ཋ', 'ḍ': 'ཌ', 'ḍh': 'ཌྷ', 'ṇ': 'ཎ', t: 'ཏ', th: 'ཐ', d: 'ད', dh: 'དྷ', n: 'ན', p: 'པ', ph: 'ཕ', b: 'བ', bh: 'བྷ', m: 'མ', y: 'ཡ', r: 'ར', l: 'ལ', 'ḷ': 'ལ༹', v: 'ཝ', s: 'ས', h: 'ཧ' };
  const tbSub = s => Array.from(s).map((c, i) => i === 0 && c >= 'ཀ' && c <= 'ཬ' ? String.fromCharCode(c.charCodeAt(0) + 0x50) : c).join('');
  const CY = { a: 'а', 'ā': 'а̄', i: 'и', 'ī': 'ӣ', u: 'у', 'ū': 'ӯ', e: 'е', o: 'о', k: 'к', kh: 'кх', g: 'г', gh: 'гх', 'ṅ': 'н̇', c: 'ч', ch: 'чх', j: 'дж', jh: 'джх', 'ñ': 'н̃',
    'ṭ': 'т̣', 'ṭh': 'т̣х', 'ḍ': 'д̣', 'ḍh': 'д̣х', 'ṇ': 'н̣', t: 'т', th: 'тх', d: 'д', dh: 'дх', n: 'н', p: 'п', ph: 'пх', b: 'б', bh: 'бх', m: 'м', y: 'й', r: 'р', l: 'л', 'ḷ': 'л̣', v: 'в', s: 'с', h: 'х', 'ṃ': 'м̣' };

  function tokens(s) {                                       // Roman Pali -> [{c:'kh'}|{v:'ā'}|{m:1}|{x:'.'}]
    const out = []; let i = 0;
    s = s.normalize('NFC').toLowerCase().replace(/ṁ/g, 'ṃ');
    while (i < s.length) {
      const two = s.substr(i, 2);
      if (CONS.includes(two)) { out.push({ c: two }); i += 2; continue; }
      const one = s[i];
      if (CONS.includes(one)) out.push({ c: one });
      else if (VOW.includes(one)) out.push({ v: one });
      else if (one === 'ṃ') out.push({ m: 1 });
      else out.push({ x: one });
      i++;
    }
    return out;
  }
  function abugida(s, t) {
    const tk = tokens(s); let out = '';
    for (let i = 0; i < tk.length; i++) {
      const k = tk[i];
      if (k.c) {
        const nx = tk[i + 1] || {};
        let letter = t.C[k.c];
        const prev = tk[i - 1] || {};
        if (t.sub && prev.c) letter = tbSub(letter);           // Tibetan: the second consonant of a cluster sits below
        if (nx.v) {
          if (nx.v === 'a') out += letter;
          else if (t.pre && t.pre[nx.v]) out += t.pre[nx.v] + letter;
          else out += letter + t.S[nx.v];
          i++;
        } else if (nx.c) out += letter + (t.sub ? '' : t.vir);    // a cluster: virama / coeng (Khmer) / phinthu (Thai)
        else out += letter + (t.sub ? t.vir : t.vir);
      } else if (k.v) {
        if (t.ind0) out += t.pre && t.pre[k.v] ? t.pre[k.v] + t.ind0 : t.ind0 + (k.v === 'a' ? '' : t.S[k.v]);
        else out += t.I[k.v];
      } else if (k.m) out += t.anu;
      else out += k.x;
    }
    return out;
  }
  function cyr(s) { return tokens(s).map(k => k.c ? CY[k.c] : k.v ? CY[k.v] : k.m ? CY['ṃ'] : k.x).join(''); }
  const cache = new Map();
  function convert(roman, code) {
    if (!roman || code === 'ro' || code === 'my') return roman || '';
    const key = code + '|' + roman;
    if (cache.has(key)) return cache.get(key);
    const r = code === 'cy' ? cyr(roman) : abugida(roman, T[code]);
    cache.set(key, r);
    return r;
  }
  window.PaliScript = { convert, SCRIPTS };
})();
