/* PaliSpeech (Msg 26, 23 Dec 2026): how the device's voices should SAY Pāḷi words. Speech only: the displayed text is
   never changed.

   Jansen tested Read aloud on DN 0.1 p. 1: English and French voices read Pāḷi fairly well except c/cc (read as "k"),
   the English voice spells "ca" as "see-ay", vowel sequences such as "gatiyā" come out wrong, and the Vietnamese and
   Czech voices garble any Pāḷi word longer than about four syllables.

   PaliSpeech.plan(text, opts) -> [{text, lang}]
     opts.lang  the reader's text language ('en','fr','de','it','cs','hu','ru','hi','mr','bn','ta','si','th','km','ja',
                'vi','my'; the reader's 'mm' is accepted for Burmese and returned as given)
     opts.pali  true when the whole text is Pāḷi (the Pāḷi line)
     opts.vocab optional Set of lower-case Pāḷi words of the section (the part's roman words)
     opts.route 'auto' (default) | 'respell' (never a Hindi voice) | 'hindi' (Pāḷi always as Devanagari for a Hindi
                voice) | 'off' (text unchanged)
     opts.voices optional list of voice-like objects {lang} (tests); otherwise speechSynthesis.getVoices() at call time
   Every part keeps the reader's language code, except Pāḷi read by a Hindi voice: lang 'hi'.

   How each Pāḷi word is said:
   1. Hindi voice (PaliSpeech.useHindi: 'auto' = when the device has a hi-* voice, true, false): for the reader
      languages written in Latin, Cyrillic or Japanese script, the Pāḷi is converted to Devanagari (exact, letter by
      letter) and read by the Hindi voice.
   2. Otherwise a respelling for the reader's own voice: en, fr, de, it, hu, cs (Czech spelling, at most one hyphen
      at a compound boundary, Msg 28), vi (one Vietnamese syllable per Pāḷi syllable), ru (Cyrillic), ja (katakana); the Indic and South-East
      Asian languages get the Pāḷi in their own script (hi/mr Devanagari, bn, si, th, km, ta, my).
   PaliSpeech.convert(word, code) and PaliSpeech.respell(word, lang) are exported for the tests and the listening page.

   Msg 26b (23 Dec 2026, after the Gemini reports "Nissaya Pāḷi TTS and Browser Voices" and "Nissaya Pāḷi Terms in
   Vietnamese TTS"): Vietnamese respelled for the Northern browser voices; Vietnamese names and terms read instead of the
   Pāḷi (opts.viTerms / PaliSpeech.viTerms: 'namtong' default, 'phothong', 'off'); brackets, hyphens and capitals prepared
   for Vietnamese voices; voice languages written hi_IN (Android) are found.

   Msg 28 (third Gemini report, "Making Browser Text-to-Speech Pronounce Pāḷi Words Correctly"): Czech in full Czech
   spelling with one compound hyphen instead of syllable groups; Russian э after consonants; Vietnamese text keeps the
   Vietnamese voice in useHindi 'auto' (no change of voice inside a sentence); broken "undefined" voices skipped.

   Some English rules (aspirates folded into plain stops, plain spellings with long vowels, the Pāḷi words English texts
   write without diacritics, the spelled-out abbreviations) follow respell.py of Dhamma.Gift's pali-tts
   (https://huggingface.co/dhammagift/pali-tts), used under the MIT License:
     Copyright (c) 2026 Dhamma.Gift
     Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
     documentation files (the "Software"), to deal in the Software without restriction, including without limitation the
     rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit
     persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice
     and this permission notice shall be included in all copies or substantial portions of the Software.
     THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE
     WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
     COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
     OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE. */
(function (root) {
  'use strict';

  /* ---------------- letters ---------------- */
  const CONS = ['kh', 'gh', 'ch', 'jh', 'ṭh', 'ḍh', 'th', 'dh', 'ph', 'bh', 'k', 'g', 'ṅ', 'c', 'j', 'ñ', 'ṭ', 'ḍ', 'ṇ', 't', 'd', 'n', 'p', 'b', 'm', 'y', 'r', 'l', 'ḷ', 'v', 's', 'h'];
  const VOW = ['ā', 'ī', 'ū', 'a', 'i', 'u', 'e', 'o'];
  const DIAC = /[āīūṃṁṅñṭḍṇḷĀĪŪṂṀṄÑṬḌṆḶ]/;
  const SHAPE = /^[abcdeghijklmnoprstuvyāīūṃṅñṭḍṇḷ]+$/;      // only letters Pāḷi uses (no f q w x z)
  const HASV = /[aeiouāīū]/;
  const norm = s => String(s || '').normalize('NFC').replace(/ṁ/g, 'ṃ').replace(/Ṁ/g, 'Ṃ');
  const low = s => norm(s).toLowerCase();

  function tokens(word) {                                    // -> [{c:'kh'}|{v:'ā'}|{m:1}|{x:'?'}]
    const s = low(word), out = [];
    let i = 0;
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
  const BASE = { kh: 'k', gh: 'g', ch: 'c', jh: 'j', 'ṭ': 't', 'ṭh': 't', th: 't', 'ḍ': 'd', 'ḍh': 'd', dh: 'd', ph: 'p', bh: 'b', 'ṇ': 'n', 'ḷ': 'l' };
  const base = c => BASE[c] || c;
  const isC = t => !!(t && t.c), isV = t => !!(t && t.v);
  const FRONT = new Set(['i', 'ī', 'e']);

  /* Syllables: a consonant between vowels opens the next syllable; of a cluster, the first consonant closes the syllable
     before it (pac-ca-ya, brah-ma, sam-mā); after ṃ the whole cluster opens the next one; two vowels side by side are
     two syllables (ga-ti-ā). Returns [{on:[c..], v, co:[c..|'ṃ'], start}] (start = token index). */
  function syllabify(word) {
    const tk = Array.isArray(word) ? word : tokens(word), n = tk.length, out = [];
    let i = 0, on = [], start = 0;
    while (i < n && !isV(tk[i])) { if (isC(tk[i])) on.push(tk[i].c); i++; }
    while (i < n) {
      const s = { on, v: tk[i].v, co: [], start };
      out.push(s); i++;
      if (i < n && tk[i].m) { s.co.push('ṃ'); i++; }
      let j = i; const cl = [];
      while (j < n && !isV(tk[j])) { if (isC(tk[j])) cl.push(tk[j].c); j++; }
      if (j >= n) { s.co.push(...cl); break; }
      if (s.co.length || cl.length <= 1) { on = cl; start = i; }
      else { s.co.push(cl[0]); on = cl.slice(1); start = i + 1; }
      i = j;
    }
    if (!out.length && on.length) out.push({ on, v: '', co: [], start: 0 });
    return out;
  }

  /* ---------------- scripts (port of site/js/scripts.js and build/pali_script.py) ---------------- */
  const DV = { k: 0x915, kh: 0x916, g: 0x917, gh: 0x918, 'ṅ': 0x919, c: 0x91A, ch: 0x91B, j: 0x91C, jh: 0x91D, 'ñ': 0x91E, 'ṭ': 0x91F, 'ṭh': 0x920, 'ḍ': 0x921, 'ḍh': 0x922, 'ṇ': 0x923,
    t: 0x924, th: 0x925, d: 0x926, dh: 0x927, n: 0x928, p: 0x92A, ph: 0x92B, b: 0x92C, bh: 0x92D, m: 0x92E, y: 0x92F, r: 0x930, l: 0x932, 'ḷ': 0x933, v: 0x935, s: 0x938, h: 0x939 };
  const DVI = { a: 0x905, 'ā': 0x906, i: 0x907, 'ī': 0x908, u: 0x909, 'ū': 0x90A, e: 0x90F, o: 0x913 };
  const DVS = { 'ā': 0x93E, i: 0x93F, 'ī': 0x940, u: 0x941, 'ū': 0x942, e: 0x947, o: 0x94B };
  const OFF = { dv: 0, bn: 0x80 };
  const FIX = { bn: { v: 0x9AC, 'ḷ': 0x9B2 } };              // Bengali has no v and no ḷa: ব, ল
  const chr = c => String.fromCharCode(c);
  function indic(code) {
    const o = OFF[code], f = FIX[code] || {}, C = {}, I = {}, S = {};
    for (const k in DV) C[k] = chr(f[k] || DV[k] + o);
    for (const k in DVI) I[k] = chr(DVI[k] + o);
    for (const k in DVS) S[k] = chr(DVS[k] + o);
    return { C, I, S, vir: chr(0x94D + o), anu: chr(0x902 + o) };
  }
  const CONS_ORDER = ['k', 'kh', 'g', 'gh', 'ṅ', 'c', 'ch', 'j', 'jh', 'ñ', 'ṭ', 'ṭh', 'ḍ', 'ḍh', 'ṇ', 't', 'th', 'd', 'dh', 'n', 'p', 'ph', 'b', 'bh', 'm', 'y', 'r', 'l', 'ḷ', 'v', 's', 'h'];
  const VOW_ORDER = ['a', 'ā', 'i', 'ī', 'u', 'ū', 'e', 'o'];
  const zip = (keys, str) => { const a = Array.from(str), o = {}; keys.forEach((k, i) => o[k] = a[i]); return o; };
  const tab = (cons, ind, sig, vir, anu, extra) => Object.assign({ C: zip(CONS_ORDER, cons), I: zip(VOW_ORDER, ind), S: zip(VOW_ORDER.slice(1), sig), vir, anu }, extra || {});
  const TB = { dv: indic('dv'), bn: indic('bn') };
  TB.si = tab('කඛගඝඞචඡජඣඤටඨඩඪණතථදධනපඵබභමයරලළවසහ', 'අආඉඊඋඌඑඔ', ['ා', 'ි', 'ී', 'ු', 'ූ', 'ෙ', 'ො'], '්', 'ං');
  TB.th = tab('กขคฆงจฉชฌญฏฐฑฒณตถทธนปผพภมยรลฬวสห', '', ['า', 'ิ', 'ี', 'ุ', 'ู', 'เ', 'โ'], 'ฺ', 'ํ', { pre: { e: 'เ', o: 'โ' }, ind0: 'อ' });
  TB.km = tab('កខគឃងចឆជឈញដឋឌឍណតថទធនបផពភមយរលឡវសហ', 'អអាឥឦឧឩឯឱ', ['ា', 'ិ', 'ី', 'ុ', 'ូ', 'េ', 'ោ'], '្', 'ំ');
  TB.km.I = { a: 'អ', 'ā': 'អា', i: 'ឥ', 'ī': 'ឦ', u: 'ឧ', 'ū': 'ឩ', e: 'ឯ', o: 'ឱ' };
  // Tamil has one letter for k/kh/g/gh, c/ch, ṭ/ṭh/ḍ/ḍh, t/th/d/dh, p/ph/b/bh; j, s, h use the Grantha letters ஜ ஸ ஹ
  TB.ta = tab(['க', 'க', 'க', 'க', 'ங', 'ச', 'ச', 'ஜ', 'ஜ', 'ஞ', 'ட', 'ட', 'ட', 'ட', 'ண', 'த', 'த', 'த', 'த', 'ந', 'ப', 'ப', 'ப', 'ப', 'ம', 'ய', 'ர', 'ல', 'ள', 'வ', 'ஸ', 'ஹ'].join(''),'அஆஇஈஉஊஏஓ', ['ா', 'ி', 'ீ', 'ு', 'ூ', 'ே', 'ோ'], '்', 'ம்');

  function abugida(word, t, opt) {
    const tk = tokens(word); let out = '';
    for (let i = 0; i < tk.length; i++) {
      const k = tk[i];
      if (k.c) {
        const nx = tk[i + 1] || {}, letter = t.C[k.c];
        if (nx.v) {
          if (nx.v === 'a') out += letter + (opt && opt.finalA && i + 2 >= tk.length ? t.S['ā'] : '');
          else if (t.pre && t.pre[nx.v]) out += t.pre[nx.v] + letter;
          else out += letter + t.S[nx.v];
          i++;
        } else out += letter + t.vir;
      } else if (k.v) {
        if (t.ind0) out += t.pre && t.pre[k.v] ? t.pre[k.v] + t.ind0 : t.ind0 + (k.v === 'a' ? '' : t.S[k.v]);
        else out += t.I[k.v];
      } else if (k.m) out += t.anu;
      else out += k.x;
    }
    return out;
  }

  /* Msg 31: "Hifihe" (Jansen's name, 24 Dec 2026) = the Pāḷi read by a Hindi voice from Devanagari, final short a held.
     Jansen heard it about 90 % right; the rest was Hindi schwa deletion: a Hindi voice drops the inherent a of an akṣara
     inside a word (ब्रह्मजाला -> "Brahmjāla", पञ्ञापज्जोतविहतमोहतमं -> "paññāpajjotvihitmohatmaṃ"), with it a separate "ha"
     (करुणासीतलहदयं -> "Karunasitalade"), and the vowel before a final anusvāra (सुगतं -> "sugat"). Measured with the
     Microsoft online Hindi voices Edge uses (edge-tts) and a phoneme recogniser (wav2vec2 espeak), 190 Pāḷi words and the
     16 Pāḷi lines of DN 0.1 (build/review/msg31/speech_fixes.md), the fix that keeps the syllables is:
     - a ZERO-WIDTH SPACE (U+200B, invisible, speech only) before and after every syllable with an inner short a, except
       after the first syllable: the voice then treats that syllable as a short word of its own, and Hindi never drops the
       a of a one-syllable word: ब्रह्​म​जाला, करुणासी​त​ल​ह​द​यम्, म​हा​कस्​स​पा. This also keeps a separate "ha";
     - a final ṃ as म् (सुगतम्) instead of the anusvāra ं, which the voice dropped together with its vowel;
     - the final short a held (written ā), as on 24 Dec.
     Tried and not taken: zero-width (non-)joiners, avagraha ऽ, hyphens (no effect or worse); the inner a written out
     (म्अ, helped half as much); every inner a written long (kept the vowels but makes them long).
     Msg 33 (Jansen's second review, 24 Dec 2026; measured as in Msg 31, build/review/msg31/speech_fixes.md, section Msg 33):
     - ḷ is written ल़ (ल with nukta), not ळ: the Hindi voices said ळ as a flap (Chaḷabhiññatāya -> "carabinataya", Jansen:
       "lala"); with ल़ the recogniser heard l in 34 of 34 ḷ syllables (ळ: 3 of 34), syllables said in full 67.8 -> 93.2 %
       (Madhur), 70.3 -> 88.1 % (Swara). Plain ल scored the same within 2.5 points; ल़ keeps ḷ apart from l in the text sent.
     - a short i closed by a double consonant or a cluster (nibbāna, bhikkhu, citta, -yissāmi) is written ī: the voices said
       it as [e] ("nebana", "beku"; Jansen: "si -> se"): i heard as e 36.4 -> 12.1 % of those i's, syllables 82.7 -> 88.0 %. */
  const ZWSP = '\u200B';
  function hifihe(word) {
    const t = TB.dv, tk = tokens(word), sy = syllabify(tk), last = sy.length - 1;
    const inner = (s, k) => s.v === 'a' && !(k === last && !s.co.length);   // a short a Hindi may drop (not the held final a)
    const cut = new Set();
    sy.forEach((s, k) => { if (k > 0 && (inner(s, k) || (k > 1 && inner(sy[k - 1], k - 1)))) cut.add(s.start); });
    let out = '';
    for (let i = 0; i < tk.length; i++) {
      const k = tk[i];
      if (cut.has(i)) out += ZWSP;
      if (k.c) {
        const nx = tk[i + 1] || {}, letter = t.C[k.c];
        if (nx.v) {
          if (nx.v !== 'a') out += letter + t.S[nx.v];
          else out += letter + (i + 2 >= tk.length ? t.S['ā'] : '');                  // final a held (written ā)
          i++;
        } else out += letter + t.vir;
      } else if (k.v) out += t.I[k.v];
      else if (k.m) out += i + 1 >= tk.length ? t.C.m + t.vir : t.anu;              // final ṃ as म्, inside a word ं
      else out += k.x;
    }
    // Msg 33: ḷ as ल़; a short i in a closed syllable (ि + consonant + virama) as ī
    return out.replace(/\u0933/g, '\u0932\u093C').replace(/\u093F(?=[\u0915-\u0939](?:\u093C)?\u094D)/g, '\u0940');
  }

  // Myanmar (port of build/pali_script.py: medials ျ ြ ွ ှ, kinzi, ည, ဿ, tall ါ)
  const MY = { kh: 'ခ', gh: 'ဃ', ch: 'ဆ', jh: 'ဈ', 'ṭh': 'ဌ', 'ḍh': 'ဎ', th: 'ထ', dh: 'ဓ', ph: 'ဖ', bh: 'ဘ', k: 'က', g: 'ဂ', 'ṅ': 'င', c: 'စ', j: 'ဇ', 'ñ': 'ဉ', 'ṭ': 'ဋ', 'ḍ': 'ဍ', 'ṇ': 'ဏ', t: 'တ',
    d: 'ဒ', n: 'န', p: 'ပ', b: 'ဗ', m: 'မ', y: 'ယ', r: 'ရ', l: 'လ', v: 'ဝ', s: 'သ', h: 'ဟ', 'ḷ': 'ဠ' };
  const MY_SIGN = { a: '', 'ā': 'ာ', i: 'ိ', 'ī': 'ီ', u: 'ု', 'ū': 'ူ', e: 'ေ', o: 'ော' };
  const MY_IND = { a: 'အ', 'ā': 'အာ', i: 'ဣ', 'ī': 'ဤ', u: 'ဥ', 'ū': 'ဦ', e: 'ဧ', o: 'ဩ' };
  const MY_TALL = new Set(Array.from('ခဂငဒပဝ')), MY_MED = { y: 'ျ', r: 'ြ', v: 'ွ', h: 'ှ' }, MY_HBASE = new Set(Array.from('ñnṇmlḷyv'));
  const MY_LET = /[ကခဂဃငစဆဇဈဉညဋဌဍဎဏတထဒဓနပဖဗဘမယရလဝသဟဠဿ]/g;
  function myCluster(cs) {
    let out = '', i = 0;
    while (i < cs.length) {
      let c = cs[i]; const nxt = cs[i + 1];
      if (c === 'ñ' && nxt === 'ñ') { out += 'ည'; i += 2; }
      else if (c === 's' && nxt === 's') { out += 'ဿ'; i += 2; }
      else if (c === 'ṅ' && nxt !== undefined) { out += 'င်္'; i += 1; continue; }
      else { out += MY[c]; i += 1; }
      while (i < cs.length && MY_MED[cs[i]] && !(cs[i] === 'h' && !MY_HBASE.has(c))) {
        if (cs[i] === 'y' && i + 1 < cs.length && !MY_MED[cs[i + 1]]) break;
        out += MY_MED[cs[i]]; c = cs[i]; i++;
      }
      if (i < cs.length) out += '္';
    }
    return out;
  }
  function myWord(w) {
    let out = '', cl = [];
    for (const t of tokens(w)) {
      if (t.c) cl.push(t.c);
      else if (t.v) {
        if (cl.length) {
          const b = myCluster(cl), lets = b.match(MY_LET) || [''], last = lets[lets.length - 1];
          let sign = MY_SIGN[t.v];
          if ((t.v === 'ā' || t.v === 'o') && (MY_TALL.has(last) || b.endsWith('ဒ္ဓ')) && !/[ျြ]/.test(b)) sign = t.v === 'ā' ? 'ါ' : 'ေါ';
          out += b + sign; cl = [];
        } else out += MY_IND[t.v];
      } else if (t.m) { if (cl.length) { out += myCluster(cl); cl = []; } out += 'ံ'; }
      else { if (cl.length) { out += myCluster(cl) + '်'; cl = []; } out += t.x; }
    }
    if (cl.length) out += myCluster(cl) + '်';
    return out;
  }

  // Russian: plain Cyrillic as Russian Buddhist books write Pāḷi (Дхамма, Будда, сутта); no combining marks
  const RU = { k: 'к', kh: 'кх', g: 'г', gh: 'гх', 'ṅ': 'н', c: 'ч', ch: 'чх', j: 'дж', jh: 'джх', 'ñ': 'нь', 'ṭ': 'т', 'ṭh': 'тх', 'ḍ': 'д', 'ḍh': 'дх', 'ṇ': 'н',
    t: 'т', th: 'тх', d: 'д', dh: 'дх', n: 'н', p: 'п', ph: 'пх', b: 'б', bh: 'бх', m: 'м', r: 'р', l: 'л', 'ḷ': 'л', v: 'в', s: 'с', h: 'х' };
  const RU_V = { a: 'а', 'ā': 'а', i: 'и', 'ī': 'и', u: 'у', 'ū': 'у', e: 'е', o: 'о' };
  const RU_IOT = { a: 'я', 'ā': 'я', i: 'и', 'ī': 'и', u: 'ю', 'ū': 'ю', e: 'е', o: 'о' };
  function ruWord(w) {
    const tk = tokens(w); let out = '';
    for (let i = 0; i < tk.length; i++) {
      const t = tk[i], p = tk[i - 1], nx = tk[i + 1];
      // Msg 28: э also after a consonant (дэва, мэтта): Pāḷi e does not soften it. Msg 33: but е after ч (чева): Russian
      // never writes чэ, and Jansen heard ceva as "chevayaya"
      if (t.v) out += t.v === 'e' ? (p && (p.c === 'c' || p.c === 'ch') ? 'е' : 'э') : RU_V[t.v];
      // Msg 31 wrote a final ṃ as мм; Msg 33 (Jansen: "-ṃ is now read as -mam such as in hadayaṃ ... before it was a clear
      // -am"): one м again, as on 24 Dec
      else if (t.m) out += 'м';
      else if (t.c === 'y') {
        // Msg 31: y + a inside a word is йа, not я/ья: the voice reduced an unstressed я to "e" (paccaya -> "паччe",
        // Jansen: "a clear -ya"); with йа the recogniser heard the a again (build/review/msg31/speech_fixes.md).
        // Msg 33: before a final ṃ it is я again (хадаям, as on 24 Dec; the recogniser heard "hadayam" in full, with йам "hadaiim")
        if (isV(nx) && (nx.v === 'a' || nx.v === 'ā') && p && tk[i + 2] && tk[i + 2].m && i + 3 >= tk.length) { out += 'я'; i++; }
        else if (isV(nx) && (nx.v === 'a' || nx.v === 'ā') && p) { out += 'йа'; i++; }
        else if (isV(nx)) { out += (isC(p) && p.c !== 'y' ? 'ь' : '') + (nx.v === 'o' ? 'йо' : RU_IOT[nx.v]); i++; }
        else out += 'й';
      } else if (t.c === 'ñ') {
        if (nx && nx.c === 'ñ') out += 'н';
        else if (isV(nx)) { out += 'нь' + (nx.v === 'o' ? 'о' : RU_IOT[nx.v]); i++; }
        else out += 'нь';
      // Msg 33: ch after c is ч, not чх (vinicchaya -> виниччайа, ending as паччайа, which Jansen heard clear; with ччх he
      // heard "vinicche")
      } else if (t.c === 'ch' && p && p.c === 'c') out += 'ч';
      else if (t.c) out += RU[t.c];
      else out += t.x;
    }
    return out;
  }

  // Japanese katakana, as Japanese Buddhist books write Pāḷi (ブッダ, ダンマ, ブラフマー)
  const KANA = {
    '': ['ア', 'イ', 'ウ', 'エ', 'オ'], k: ['カ', 'キ', 'ク', 'ケ', 'コ'], g: ['ガ', 'ギ', 'グ', 'ゲ', 'ゴ'], c: ['チャ', 'チ', 'チュ', 'チェ', 'チョ'],
    j: ['ジャ', 'ジ', 'ジュ', 'ジェ', 'ジョ'], 'ñ': ['ニャ', 'ニ', 'ニュ', 'ニェ', 'ニョ'], t: ['タ', 'ティ', 'トゥ', 'テ', 'ト'], d: ['ダ', 'ディ', 'ドゥ', 'デ', 'ド'],
    n: ['ナ', 'ニ', 'ヌ', 'ネ', 'ノ'], p: ['パ', 'ピ', 'プ', 'ペ', 'ポ'], b: ['バ', 'ビ', 'ブ', 'ベ', 'ボ'], m: ['マ', 'ミ', 'ム', 'メ', 'モ'],
    y: ['ヤ', 'イ', 'ユ', 'イェ', 'ヨ'], r: ['ラ', 'リ', 'ル', 'レ', 'ロ'], l: ['ラ', 'リ', 'ル', 'レ', 'ロ'], v: ['ヴァ', 'ヴィ', 'ヴ', 'ヴェ', 'ヴォ'],
    s: ['サ', 'シ', 'ス', 'セ', 'ソ'], h: ['ハ', 'ヒ', 'フ', 'ヘ', 'ホ'], 'ṅ': ['ナ', 'ニ', 'ヌ', 'ネ', 'ノ'] };
  const KCODA = { k: 'ク', g: 'グ', c: 'チ', j: 'ジ', t: 'ト', d: 'ド', p: 'プ', b: 'ブ', s: 'ス', h: 'フ', r: 'ル', l: 'ル', v: 'ヴ', y: 'イ' };
  const NASAL = new Set(['m', 'n', 'ṇ', 'ṅ', 'ñ', 'ṃ']);
  const KV = { a: 0, 'ā': 0, i: 1, 'ī': 1, u: 2, 'ū': 2, e: 3, o: 4 };
  function jaWord(w) {
    const sy = syllabify(w); let out = '';
    sy.forEach((s, k) => {
      s.on.slice(0, -1).forEach(c => { out += NASAL.has(c) ? 'ン' : KCODA[base(c)] || ''; });
      const c0 = s.on.length ? base(s.on[s.on.length - 1]) : '';
      if (s.v) {
        out += (KANA[c0] || KANA[''])[KV[s.v]];
        if (s.v === 'ā' || s.v === 'ī' || s.v === 'ū' || ((s.v === 'e' || s.v === 'o') && !s.co.length)) out += 'ー';
      } else if (c0) out += KCODA[c0] || '';
      s.co.forEach(c => {
        const nx = sy[k + 1] && sy[k + 1].on[0];
        if (NASAL.has(c)) out += 'ン';
        else if (nx && base(nx) === base(c) && c !== 'y') out += 'ッ';
        else out += KCODA[base(c)] || '';
      });
    });
    return out;
  }

  /* Vietnamese (Msg 26b, rules of the Gemini report "Nissaya Pāḷi Terms in Vietnamese TTS", for the Northern voices
     that browsers offer: Edge HoaiMy / NamMinh, Google vi-VN). One valid Vietnamese syllable per Pāḷi syllable, so the
     voice reads each as a word: paccaya "pách cha ia", saṅgīti "xăng ghi ti", Brahmajāla "bờ ra ma gia la".
     - Northern voices say d, gi and r as /z/: Pāḷi y + vowel becomes an i-glide (ia, iu; nikāya "ni ca ia"), d/ḍ/dh are
       đ, j is gi (the /z/ is the nearest Northern sound), g before i/e is gh (gi would be /z/), k before i/e is k.
     - ph is p and bh is b (Vietnamese ph is /f/), c is ch, s is x, t/ṭ are t (never tr), ñ is nh.
     - Codas: ṃ after a is ăng (arahaṃ "a ra hăng"), after u ung, after i inh; a short a closed by m/n/ṅ is ă (xăm, xăn,
       xăng); an open a stays a (Vietnamese has no open ă); ñ closes as nh (paññā "panh nha").
     - A syllable closed by a stop (p t c ch) takes the sắc tone: bút, át, pách, níp; open and nasal syllables stay level.
     - Geminates are split over two syllables (-tt- "t t", -cc- "ch ch", -bb- "p b", -ss- "t x"); an initial cluster takes
       "ờ" (bờ ra ma). */
  const VI_V = { a: 'a', 'ā': 'a', i: 'i', 'ī': 'i', u: 'u', 'ū': 'u', e: 'ê', o: 'ô' };
  const VI_SAC = { a: 'á', i: 'í', u: 'ú', 'ê': 'ế', 'ô': 'ố' };
  function viOnset(c, front) {
    switch (c) {
      case 'k': return front ? 'k' : 'c';
      case 'kh': return 'kh';
      case 'g': case 'gh': return front ? 'gh' : 'g';
      case 'ṅ': return front ? 'ngh' : 'ng';
      case 'c': case 'ch': return 'ch';
      case 'j': case 'jh': return 'gi';
      case 'ñ': return 'nh';
      case 't': case 'ṭ': return 't';
      case 'th': case 'ṭh': return 'th';
      case 'd': case 'ḍ': case 'dh': case 'ḍh': return 'đ';
      case 'n': case 'ṇ': return 'n';
      case 'p': case 'ph': return 'p';
      case 'b': case 'bh': return 'b';
      case 's': return 'x';
      case 'l': case 'ḷ': return 'l';
      default: return c;                                         // m r v h (y is handled as a glide)
    }
  }
  // vowel + coda -> [rhyme, stop?]; short = Pāḷi short a (only it becomes ă before a nasal)
  function viRhyme(v, co) {
    const vv = VI_V[v], shortA = v === 'a';
    if (!co) return [vv, false];
    const c = co === 'ṃ' ? 'ṃ' : base(co);
    switch (c) {
      case 'ṃ': case 'ṅ': return [{ a: shortA ? 'ăng' : 'ang', i: 'inh', u: 'ung', 'ê': 'ênh', 'ô': 'ông' }[vv], false];
      case 'm': return [(shortA ? 'ă' : vv) + 'm', false];
      case 'n': return [(shortA ? 'ă' : vv) + 'n', false];
      case 'ñ': return [{ a: 'anh', i: 'inh', u: 'un', 'ê': 'ênh', 'ô': 'ôn' }[vv], false];
      case 'k': case 'g': return [{ a: 'ác', i: 'ích', u: 'úc', 'ê': 'ếch', 'ô': 'ốc' }[vv], true];
      case 'c': case 'j': return [{ a: 'ách', i: 'ích', u: 'út', 'ê': 'ếch', 'ô': 'ốt' }[vv], true];
      case 't': case 'd': case 's': return [VI_SAC[vv] + 't', true];
      case 'p': case 'b': return [VI_SAC[vv] + 'p', true];
      case 'y': return [vv === 'a' ? 'ay' : vv, false];
      default: return [vv, false];                               // v l r h: not written
    }
  }
  const viCo = o => o === 'c' ? 'cờ' : o === 'gi' ? 'giờ' : o + 'ờ'; // a consonant of a cluster said on its own
  function viWord(w) {
    const out = [];
    for (const s of syllabify(w)) {
      let on = s.on.filter((c, i) => !(c === 'h' && s.on.length > 1));
      const glide = on[on.length - 1] === 'y';                   // y + vowel: an i-glide, not d (d is /z/ in the North)
      if (glide) on = on.slice(0, -1);
      on.slice(0, -1).forEach(c => out.push(viCo(viOnset(c, false))));
      const c0 = on[on.length - 1];
      if (!s.v) { if (c0) out.push(viCo(viOnset(c0, false))); continue; }
      const co = s.co[0];
      if (glide) {
        const ons = c0 ? viOnset(c0, true) : '';
        const open = !co || co === 'y';
        if (open && (s.v === 'a' || s.v === 'ā')) { out.push(ons + 'ia'); continue; }
        if (open && (s.v === 'u' || s.v === 'ū')) { out.push(ons + 'iu'); continue; }
        if (s.v === 'i' || s.v === 'ī') { const [r] = viRhyme(s.v, co); out.push((ons === 'gi' ? 'g' : ons) + r); continue; }
        out.push(ons + 'i');                                     // ye -> i ê, yaṃ -> i ăng
        out.push(viRhyme(s.v, co)[0]);
        continue;
      }
      const front = FRONT.has(s.v);
      let ons = c0 ? viOnset(c0, front) : '';
      const [rh] = viRhyme(s.v, co);
      if (ons === 'gi' && rh[0] && 'iíì'.includes(rh[0])) ons = 'g';   // gi + i = "gi"
      out.push(ons + rh);
    }
    return out.join(' ');
  }

  /* ---------------- Latin respellings ---------------- */
  // one function per language: (token, prev, next, isLast, tokens, i) -> text
  const nxIs = (nx, ...cs) => !!(nx && cs.includes(nx.c));
  const iyBreak = (t, p, nx) => t.c === 'y' && p && (p.v === 'i' || p.v === 'ī') && isV(nx);   // gatiyā -> gati-yā
  const RS = {
    en(t, p, nx, last) {
      if (t.v) return (isV(p) ? '-' : '') + ({ a: 'a', 'ā': 'aa', i: 'i', 'ī': 'ee', u: 'u', 'ū': 'oo', e: last ? 'ay' : 'e', o: 'o' })[t.v];
      if (t.m) return nxIs(nx, 'k', 'kh', 'g', 'gh') ? 'n' : 'm';
      const pre = iyBreak(t, p, nx) ? '-' : '';
      switch (t.c) {
        case 'c': return nxIs(nx, 'c', 'ch') ? 't' : 'ch';
        case 'j': return nxIs(nx, 'j', 'jh') ? 'd' : 'j';
        case 'jh': return 'j';
        case 'ñ': return nxIs(nx, 'ñ') ? 'n' : 'ny';
        case 'ṅ': case 'ṇ': return 'n';
        case 'ṭ': case 'ṭh': case 'th': return 't';
        // aspirates folded into plain stops: an English voice cannot aspirate on cue and reads "dh", "bh", "gh" oddly
        // (rule of Dhamma.Gift's respell.py, MIT: Dhamma -> Damma, bhikkhu -> bikku)
        case 'ḍ': case 'ḍh': case 'dh': return 'd';
        case 'kh': return 'k';
        case 'gh': return 'g';
        case 'bh': return 'b';
        case 'ph': return 'p';
        case 'ḷ': return 'l';
        default: return pre + t.c;
      }
    },
    fr(t, p, nx) {
      if (t.v) return (isV(p) ? '-' : '') + ({ a: 'a', 'ā': 'a', i: 'i', 'ī': 'i', u: 'ou', 'ū': 'ou', e: 'é', o: 'o' })[t.v];
      if (t.m) return 'm';
      switch (t.c) {
        case 'k': case 'kh': return 'k';
        case 'g': case 'gh': return nx && FRONT.has(nx.v) ? 'gu' : 'g';
        case 'c': return nxIs(nx, 'c', 'ch') ? 't' : 'tch';
        case 'ch': return 'tch';
        case 'j': return nxIs(nx, 'j', 'jh') ? 'd' : 'dj';
        case 'jh': return 'dj';
        case 'ñ': return nxIs(nx, 'ñ') ? '' : 'gn';
        case 'ṅ': case 'ṇ': return 'n';
        case 'ṭ': case 'ṭh': case 'th': return 't';
        case 'ḍ': case 'ḍh': case 'dh': return 'd';
        case 'ph': return 'p';
        case 'bh': return 'b';
        case 'ḷ': return 'l';
        case 'v': return p && p.c && 'tṭ'.includes(p.c[0]) ? 'w' : 'v';  // Msg 31: "tv" was voiced to "dv" ("bhavedva"); "tw" keeps the t
        case 'y': return (isV(p) && isV(nx) ? '-' : '') + 'y';  // "aya" would be read as "è-ya"
        case 's': return isV(p) && isV(nx) ? 'ss' : 's';          // a single s between vowels would be read as z
        default: return t.c;
      }
    },
    de(t, p, nx, last) {
      if (t.v) return (isV(p) ? '-' : '') + ({ a: 'a', 'ā': 'aa', i: 'i', 'ī': 'ie', u: 'u', 'ū': 'uh', e: last ? 'ee' : 'e', o: 'o' })[t.v];
      if (t.m) return 'm';
      switch (t.c) {
        case 'k': case 'kh': return 'k';
        case 'g': case 'gh': return 'g';
        case 'c': return nxIs(nx, 'c', 'ch') ? 't' : 'tsch';
        case 'ch': return 'tsch';
        case 'j': return nxIs(nx, 'j', 'jh') ? 'd' : 'dsch';
        case 'jh': return 'dsch';
        case 'ñ': return nxIs(nx, 'ñ') ? 'n' : 'nj';
        case 'ṅ': case 'ṇ': return 'n';
        case 'ṭ': case 'ṭh': case 'th': return 't';
        case 'ḍ': case 'ḍh': case 'dh': return 'd';
        case 'ph': return 'p';
        case 'bh': return 'b';
        case 'ḷ': return 'l';
        case 'y': return (iyBreak(t, p, nx) ? '-' : '') + 'j';
        case 'v': return 'w';
        default: return t.c;
      }
    },
    it(t, p, nx) {
      if (t.v) return (isV(p) ? '-' : '') + ({ a: 'a', 'ā': 'a', i: 'i', 'ī': 'i', u: 'u', 'ū': 'u', e: 'e', o: 'o' })[t.v];
      if (t.m) return 'm';
      const front = nx && FRONT.has(nx.v), back = isV(nx) && !front;
      switch (t.c) {
        case 'k': case 'kh': return front ? 'ch' : 'c';
        case 'g': case 'gh': return front ? 'gh' : 'g';
        case 'c': case 'ch': return back ? 'ci' : 'c';
        case 'j': case 'jh': return back ? 'gi' : 'g';
        case 'ñ': return nxIs(nx, 'ñ') ? '' : 'gn';
        case 'ṅ': case 'ṇ': return 'n';
        case 'ṭ': case 'ṭh': case 'th': return 't';
        case 'ḍ': case 'ḍh': case 'dh': return 'd';
        case 'ph': return 'p';
        case 'bh': return 'b';
        case 'ḷ': return 'l';
        case 'y': return (iyBreak(t, p, nx) ? '-' : '') + 'i';
        case 'h': return '';
        default: return t.c;
      }
    },
    hu(t, p, nx) {
      if (t.v) return (isV(p) ? '-' : '') + ({ a: 'a', 'ā': 'á', i: 'i', 'ī': 'í', u: 'u', 'ū': 'ú', e: 'é', o: 'o' })[t.v];
      if (t.m) return 'm';
      switch (t.c) {
        case 'k': case 'kh': return 'k';
        case 'g': case 'gh': return 'g';
        case 'c': return nxIs(nx, 'c', 'ch') ? 'c' : 'cs';
        case 'ch': return 'cs';
        case 'j': return nxIs(nx, 'j', 'jh') ? 'd' : 'dzs';
        case 'jh': return 'dzs';
        case 'ñ': return nxIs(nx, 'ñ') ? 'n' : 'ny';
        case 'ṅ': case 'ṇ': return 'n';
        case 'ṭ': case 'ṭh': case 'th': return 't';
        case 'ḍ': case 'ḍh': case 'dh': return 'd';
        case 'ph': return 'p';
        case 'bh': return 'b';
        case 'ḷ': return 'l';
        case 'y': return (iyBreak(t, p, nx) ? '-' : '') + 'j';
        case 's': return nxIs(nx, 's') ? 's' : 'sz';
        default: return t.c;
      }
    },
    cs(t, p, nx, last, tk, i) {
      if (t.v) {
        const hard = p && ['t', 'ṭ', 'th', 'ṭh', 'd', 'ḍ', 'dh', 'ḍh', 'n', 'ṇ'].includes(p.c);   // ti, di, ni: hard, not ťi ďi ňi
        const n2 = tk[i + 2], open = !(nx && nx.m) && (!isC(nx) || !isC(n2));       // e/o long in an open syllable
        // Msg 33: ū after a consonant is ů, as Czech writes a long u inside a word (Jansen heard "Čú" as "Če-ú": Čúlanága ->
        // Čůlanága; syllables said in full 86.8 -> 94.7 % on 14 words with ū)
        return ({ a: 'a', 'ā': 'á', i: hard ? 'y' : 'i', 'ī': hard ? 'ý' : 'í', u: 'u', 'ū': p && p.c ? 'ů' : 'ú', e: open ? 'é' : 'e', o: open ? 'ó' : 'o' })[t.v];
      }
      // Msg 28 (Gemini report "Making Browser Text-to-Speech Pronounce Pāḷi Words Correctly"): ṃ before k/g is n (Czech
      // says n before k/g as [ŋ], as in "banka"), elsewhere m
      if (t.m) return nxIs(nx, 'k', 'kh', 'g', 'gh') ? 'n' : 'm';
      switch (t.c) {
        // voiceless aspirates folded (Czech "kh", "th", "ph" would be voiced by the Czech h: k+h -> [gɦ]); Pāḷi c and ch
        // are č, never ch (Czech ch is [x])
        case 'k': case 'kh': return 'k';
        case 'c': case 'ch': return 'č';
        case 'ṭ': case 'ṭh': case 't': case 'th': return 't';
        case 'p': case 'ph': return 'p';
        // Msg 33: voiced aspirates folded too (until Msg 32 dh, bh and džh were kept as Czech books write Dhamma, bhikkhu): the
        // voice put a vowel after the h (Jansen: Buddhopi -> "Buddhehatopi", buddhabhāvaṃ -> "buddhahabhvāvaṃ"); folded, the
        // recogniser heard 4 inserted sounds instead of 17 in 18 words with dh/bh (phone errors 18.8 -> 8.1 %)
        case 'g': return 'g';
        // Msg 31: gh is g. Jansen heard ariyasaṅghaṃ as "…ghem"; the recogniser heard "arijasangem" with gh and
        // "arijasangam" with g (build/review/msg31/speech_fixes.md)
        case 'gh': return 'g';
        case 'j': return nxIs(nx, 'j', 'jh') ? 'd' : 'dž';
        case 'jh': return 'dž';
        case 'ḍ': case 'd': case 'ḍh': case 'dh': return 'd';
        case 'b': case 'bh': return 'b';
        case 'ñ': return 'ň';
        case 'ṅ': case 'ṇ': return 'n';
        case 'ḷ': return 'l';
        case 'y': return 'j';
        default: return t.c;
      }
    }
  };
  /* Long words (Msg 28): at most ONE hyphen, at a compound boundary, in a word of HYPHEN[lang].min syllables or more. The
     boundary is where the part before or after it is a word of the section (the nissaya splits compounds into their
     words, so the members are in opts.vocab) or a word of COMPOUND; the boundary nearest the middle wins. With no known
     boundary, a word of HYPHEN[lang].middle syllables or more is cut at its middle syllable. Spaces between syllable
     groups (the Msg 26 way for Czech, still available as opt.groups for the listening page) gave every group its own
     first-syllable stress in Czech, which sounds choppy. */
  const HYPHEN = { cs: { min: 5, middle: 7 } };
  const COMPOUND = new Set(('mahā sammā sambuddha sambuddho sambuddhassa saṅgīti kathā samuppāda paṭicca nidāna vaṇṇanā ' +
    'aṭṭhakathā ṭīkā abhinava sutta suttanta piṭaka nikāya dhamma vinaya brahma jāla brahmajāla bhagavā tathāgata buddha ' +
    'sāsana saṅgha ratana vandanā loka lokā garu garuṃ hadaya hadayaṃ sīhaḷa dīpa vihāra pakāsana atthappakāsana kassapa ' +
    'sāriputta moggallāna ānanda vimutta vimuttaṃ cakka pavattana paṭṭhāna sati bhāva bhāvaṃ bhāvanā sīla samādhi paññā ' +
    'ñāṇa vimutti dassana magga phala nibbāna saṃsāra avijjā kamma vipāka citta cetasika rūpa nāma khandha āyatana dhātu ' +
    'indriya bala bojjhaṅga sacca ariya ariyasacca dukkha samudaya nirodha').split(' '));
  function sylText(tk, a, b) { return tk.slice(a, b).map(t => t.c || t.v || (t.m ? 'ṃ' : t.x || '')).join(''); }
  function cutAt(tk, lang, vocab) {                          // token index where the one hyphen goes, or -1
    const H = HYPHEN[lang]; if (!H) return -1;
    const sy = syllabify(tk), n = sy.length;
    if (n < H.min) return -1;
    const known = s => s.length >= 3 && (COMPOUND.has(s) || !!(vocab && vocab.has(s)));
    let best = -1, bestD = 1e9;                                // both sides known first (Brahmajāla-sutta), then nearest the middle
    for (let k = 2; k <= n - 2; k++) {
      const at = sy[k].start, pre = sylText(tk, 0, at), post = sylText(tk, at, tk.length);
      const both = known(pre) && known(post);
      if (!both && !known(pre) && !known(post)) continue;
      const d = Math.abs(k - n / 2) - (both ? 100 : 0);
      if (d < bestD) { bestD = d; best = at; }
    }
    if (best < 0 && H.middle && n >= H.middle) best = sy[Math.floor(n / 2)].start;
    return best;
  }

  function latin(word, lang, opt) {
    const tk = tokens(word), f = RS[lang];
    let starts = null, sep = '-';
    const size = opt && opt.groups;                            // the Msg 26 way: groups of `groups` syllables, spaces
    if (size) {
      const sy = syllabify(tk);
      sep = ' ';
      if (sy.length > size + 1) {
        starts = new Set();
        for (let k = size; k < sy.length; k += size) if (sy.length - k >= 2) starts.add(sy[k].start);
      }
    } else {
      // Msg 33: a Czech word with a double consonant gets hyphens inside its double consonants instead (respell)
      const gem = lang === 'cs' && tk.some((t, i) => t.c && tk[i + 1] && tk[i + 1].c && base(t.c) === base(tk[i + 1].c));
      const at = gem ? -1 : cutAt(tk, lang, opt && opt.vocab);
      if (at > 0) starts = new Set([at]);
    }
    let out = '';
    tk.forEach((t, i) => {
      // Msg 31: the hyphen never splits a double consonant: dhammacakkappavattana -> "dhammačakka-pavattana", not
      // "dhammačakkap-pavattana" (Jansen heard "kke"; the recogniser too, and "kka" with the hyphen before the pair).
      // Czech says a double consonant as a single one, so one letter is enough.
      if (sep === '-' && starts && starts.has(i + 1) && t.c && tk[i + 1] && tk[i + 1].c && tk[i + 1].c[0] === t.c[0]) return;   // also p+ph, t+th, k+kh
      if (starts && starts.has(i)) out += sep;
      out += t.x != null ? t.x : f(t, tk[i - 1], tk[i + 1], i === tk.length - 1, tk, i);
    });
    return out;
  }

  /* ---------------- per language ---------------- */
  const SCRIPT_OF = { hi: 'dv', mr: 'dv', ne: 'dv', bn: 'bn', si: 'si', th: 'th', km: 'km', ta: 'ta', my: 'my', mm: 'my', ru: 'ru', ja: 'ja', vi: 'vi' };
  const LATIN = new Set(['en', 'fr', 'de', 'it', 'hu', 'cs', 'vi']);       // reader text written in Latin letters
  /* Msg 31 (Jansen's listening review, 24 Dec 2026): who reads the Pāḷi words of each reader language.
     - OWN_VOICE: the language's own voice with its own respelling, judged clear: Vietnamese and Japanese (100 %), Czech
       (99.5 %), Russian (99 %), French (98 %). Vietnamese NEVER gets the Hindi voice.
     - OWN_SCRIPT: the Pāḷi in the language's own script with its own voice (how Pāḷi is read in these countries).
     - every other language (English, German, Italian, Hindi, Hungarian and any language added later): Hifihe, the Hindi
       voice with the final a held and the Msg 31 fixes, when the device has a Hindi voice; otherwise the own respelling.
     Msg 32 (Jansen, 24 Dec 2026: "The Hifihe is perfect and must be used"): Hifihe for every language except Japanese and
     Vietnamese, so also for Czech, French and Russian; their respellings stay as the fallback without a Hindi voice.
     Msg 35 (Jansen, 25 Dec 2026: "the Vietnamese speech is unable to read a word that starts by yassa... we need to set
     Hifihe as the default Pāḷi speaker"): Vietnamese too gets Hifihe by default; Set still offers its own voice. Only
     Japanese keeps its own voice. */
  const OWN_VOICE = new Set(['ja']);
  const OWN_SCRIPT = new Set(['mr', 'ne', 'bn', 'si', 'th', 'km', 'ta', 'my']);

  function convert(word, code, opt) {                        // one Pāḷi word in a script / respelling
    const w = low(word);
    switch (code) {
      case 'dv': case 'bn': case 'si': case 'th': case 'km': case 'ta': return abugida(w, TB[code], opt);
      case 'my': return myWord(w);
      case 'ru': return ruWord(w);
      case 'ja': return jaWord(w);
      case 'vi': return viWord(w);
      default: return RS[code] ? latin(w, code, opt) : w;
    }
  }
  const capFirst = (src, out) => /^\p{Lu}/u.test(norm(src)) && /^\p{Ll}/u.test(out) ? out[0].toUpperCase() + out.slice(1) : out;
  // plain spellings that stand for long vowels (Dhamma.Gift respell.py, MIT: "nibbana read nIbbana, should be nibbAAna")
  const PLAIN_LONG = { nibbana: 'nibbāna', nikaya: 'nikāya', jhana: 'jhāna', samadhi: 'samādhi', tathagata: 'tathāgata',
    satipatthana: 'satipaṭṭhāna', sila: 'sīla', rupa: 'rūpa' };
  const EN_KEEP = new Set(['buddha']);                         // English voices already say it well
  function respell(word, lang, opt) {                         // how the reader's own voice should get one Pāḷi word
    const l = lang === 'mm' ? 'my' : lang;                    // opt: {vocab: Set of section words, groups: n (Czech, Msg 26 way)}
    const code = SCRIPT_OF[l] || l;
    const lw = low(word);
    if (l === 'en' && EN_KEEP.has(lw)) return word;
    let out = convert(PLAIN_LONG[lw] || word, code, opt);
    /* Msg 33 (Jansen: "sammā became samá ... must wait a split second when the consonant is double"): the Czech voice says a
       double consonant as a single one (spoken alone, sammá was as long as samá: +0 ms, median of 20 words). A hyphen between
       the two letters (sam-má) made it 95 ms longer (15 of 20 words longer by 60 ms or more) and the syllables said in full
       rose 93.1 -> 95.7 %. Such a word gets no compound hyphen. */
    if (code === 'cs' && !(opt && opt.groups)) out = out.replace(/([bcčdfghjklmnňprřsštťvzž])\1/gi, '$1-$1');
    /* Msg 33 (Jansen: vande -> "vea-en-de"): French reads a vowel + n/m before a consonant as a nasal vowel. Written double
       with a hyphen (vann-dé), the recogniser heard the n in 13 of 13 such places (before: 1 of 13), phone errors 19.1 -> 8.2 %. */
    if (code === 'fr') out = out.replace(/([aeiouéèêy])([nm])(?=[bcdfgjklpqstvwzç])/gi, (m, v, n) => v + n + n + '-');
    return LATIN.has(l) && l !== 'vi' ? capFirst(word, out) : out;
  }

  /* ---------------- which words are Pāḷi ---------------- */
  // Pāḷi words that are written without diacritics in the translations (used when no vocab is given)
  const BUILTIN = new Set(('dhamma dhammo dhammā buddha buddho sugata sutta suttanta vinaya abhidhamma deva bhikkhu bhikkhave bhikkhunī kamma citta ' +
    'cetasika nibbana samadhi vipassana samatha kassapa gotama mahinda sariputta khuddaka majjhima digha samyutta anguttara pitaka tipitaka ' +
    'atthakatha nissaya geyya gatha udana itivuttaka jataka vedalla pariyatti patipatti pativedha tathagata arahant arahat bodhisatta brahma ' +
    'brahmajala iti pana hoti tena tattha ettha viya atha eva api ceva cettha natthi atthi vuccati dasseti idha hetu saha kho ' +
    // from Dhamma.Gift respell.py (MIT), EN_PALI_WORDS: Pāḷi words that English texts write without diacritics
    'sangha nikaya jhana metta karuna upekkha bhikkhuni dukkha anatta anicca satipatthana uposatha patimokkha moggallana ananda devadatta ' +
    'rahula khandha vedana sankhara vinnana').split(' '));
  // ordinary words of the reader's language that also occur as Pāḷi words (found in the DN 0-1 translations, 23 Dec 2026)
  const STOP = {
    en: 'a i o to so there have me no do mode pure same dive vane game sale pane hate mate rate late time name made make take came gave save are one man men can ten tan pan ban den pen hen bin din kin pin sin tin nun run sun gun bun pun had has his him her the and end ago ego via dam ram yam jam ham dim rim sum gum hum bud mud cut gut nut put hut bad dad mad pad sad bed led red bid did hid kid lid rid god nod pod rod add odd eve aye bye dye eye tie die lie pie vie hue due sue use ace ice age ape ate ore ode tea sea see bee pea apt ant art arm aim air all ill ale bale dale gale hale kale male pale tale yale bone cone done gone hone lone none tone dune june rune tune mine pine dine line nine sine tine vine kite mite site bite rite dote note tote vote rote mote cute mute lute dome home tome rope cope dope hope pope lobe robe tube cube rude dude nude bike like hike mike pike dike yoke coke joke poke soke duke nuke puke pike vile bile mile pile tile rile dime lime mime rime cage page rage sage gage wage hide ride side tide bide aide also amen idea area data panda saga yoga karma lama mama papa coca cola soda sofa diva visa vista pasta pizza opera media mania india china asia villa mantra sutra'.split(' '),
    fr: 'a o la le les et ce ne si sa ci ni ma va me te se de je tu il on un une des son ses pas par pour sur sous dans avec mais ou donc car que qui dont comme est sont ont avait cette ces bien tout tous toute plus sans entre vers chez ainsi alors aussi encore deux sage vie dire dit fait voir mot sens nom mode pure vue part cela celle celui ici the'.split(' '),
    de: 'a o so da die der das den dem des und in im ist an am um zu bei mit von vor nach aus auf hat hatte sind war wie wenn dann denn doch noch nur auch nicht kein sein seine ihr ihre man er sie es wir ein eine einen dass also hier dort mehr sehr gut'.split(' '),
    it: 'a o e i la le lo li gli il un una uno si da ha ma vi re ne me te se ti mi di ci su va sa so per con tra fra che non come anche dove solo tutto tutti tutta tipi atto passato panna metta sono era essere ogni molto bene male vita mente mano pane vino caso cosa parte pure dopo prima sempre mai'.split(' '),
    cs: 'a i o u na ve to co do tu ti si ku ke me se je by ta ty my vy on ona oni ono pro pod nad jak tak kde kdo ten tato tento toto samo sama pana mu mi ji jej jen ani ale nebo pak tedy jako proto podle mezi'.split(' '),
    hu: 'a e i o ha ki ne oda meg is az egy hogy nem de mi te ez azt van volt mint csak majd pedig vagy mert'.split(' '),
    vi: 'a e i o ra do ba ta la na so me sa tu si ma khu da cha co con cho anh em tin tim ban bao cao can cam dan gia hai hoa khi lam lai len nam nay tai tam tan the theo thi va vi bi ni ti nhu'.split(' ')
  };
  const STOPSET = {}; for (const k in STOP) STOPSET[k] = new Set(STOP[k]);

  const paliShape = lw => SHAPE.test(lw) && HASV.test(lw);
  /* strong = certainly Pāḷi (diacritics, or a Latin word inside a non-Latin text); weak = a section word that may be an
     ordinary word too: Pāḷi only next to a Pāḷi word */
  function judge(tok, lang, vocab) {
    const lw = low(tok);
    if (!paliShape(lw)) return 0;
    if (DIAC.test(lw)) return 2;
    if (!LATIN.has(lang)) return 2;
    const stop = STOPSET[lang], known = (vocab && vocab.has(lw)) || BUILTIN.has(lw);
    if (!known) return 0;
    if ((stop && stop.has(lw)) || lw.length < 3) return lw.length > 1 ? 1 : 0;
    return 2;
  }
  const JOIN_SEP = /^[\s,;:.!?'"’‘“”()[\]\-–—…]*$/;            // what may stand between two Pāḷi words of one run
  /* Msg 33 (Jansen's review: Czech "Aṭṭhakatě" was read "Ahakatě"): a word with Pāḷi letters and an ending of the reader's
     language (the Czech translations decline about 100 Pāḷi words: Aṭṭhakathě, Aṭṭhakathy, Nibbānou, jhānách, Māry) was
     not taken as Pāḷi, and the reader's voice skipped ṭ, ḍ, ṇ, ḷ. Now the Pāḷi part is read as Pāḷi: Hifihe reads the word
     with the ending turned into the nearest Pāḷi letters (Aṭṭhakathě -> aṭṭhakathe); the reader's own voice gets the stem
     respelled and the ending as written (Attakatě). Returns {pre, end} or null. */
  const HYB_END = { 'á': 'ā', 'à': 'ā', 'â': 'ā', 'ä': 'e', 'é': 'e', 'è': 'e', 'ê': 'e', 'ě': 'e', 'ë': 'e', 'í': 'ī', 'ì': 'ī', 'î': 'ī', 'ï': 'i', 'ý': 'ī',
    'ó': 'o', 'ò': 'o', 'ô': 'o', 'ö': 'o', 'ő': 'o', 'ú': 'ū', 'ů': 'ū', 'ù': 'ū', 'û': 'ū', 'ü': 'u', 'ű': 'u', 'č': 'c', 'š': 's', 'ž': 'j', 'ř': 'r',
    'ň': 'ñ', 'ť': 't', 'ď': 'd', 'ç': 's', 'ß': 's' };
  function hybrid(tok, lang) {
    if (!LATIN.has(lang) || lang === 'vi') return null;
    const w = norm(tok), lw = w.toLowerCase();
    if (!/[āīūṃṅñṭḍṇḷ]/.test(lw) || lw.length < 4) return null;
    const m = lw.match(/^([abcdeghijklmnoprstuvyāīūṃṅñṭḍṇḷ]+?)([^abcdeghijklmnoprstuvyāīūṃṅñṭḍṇḷ][\p{L}]{0,3})$/u);
    if (m && m[1].length >= 3 && HASV.test(m[1]) && /^[\p{L}]+$/u.test(m[2])) return { pre: w.slice(0, m[1].length), end: w.slice(m[1].length) };
    // Czech endings written with Pāḷi letters: -y after a consonant (Aṭṭhakathy, Theravādy), -ou (Nibbānou, Aṭṭhakathou);
    // a Pāḷi word never ends in a consonant + y or in ou
    const c = lang === 'cs' && lw.match(/^(.*[^aeiouāīūy])(y|ou)$/);
    if (c && c[1].length >= 3 && paliShape(c[1])) return { pre: w.slice(0, c[1].length), end: w.slice(c[1].length) };
    return null;
  }
  const hybPali = h => low(h.pre) + low(h.end).replace(/ch/g, 'kh').replace(/ou/g, 'o').replace(/y$/, 'i').replace(/./g, c => HYB_END[c] || (/[abcdeghijklmnoprstuvyāīūṃṅñṭḍṇḷ]/.test(c) ? c : ''));

  /* ---------------- Vietnamese terms read instead of the Pāḷi (speech only) ----------------
     Well-known names, titles and terms are read in their established Vietnamese form, as Vietnamese Dhamma talks do
     (Brahmajāla -> Phạm Võng). Only forms found in the sources below; anything else goes to the respeller.
     Msg 37 (Jansen, 25 Dec 2026, GDR question 6: "essential"): the list lives in build/speech/vi_terms.json (sources, URLs,
     counts, confidence; reviewers' copy build/review/msg37/vi-terms/vi_terms.xlsx); build/speech/make_vi_terms.py writes
     the block between VI_TERMS:BEGIN and VI_TERMS:END below (entries with confidence high or medium only).
     flags: N = a name (only when written with a capital), S = also "<form>sutta" / "<form> sutta" -> "Kinh <Vietnamese>",
            O = only as "<form>sutta" / "<form> sutta" (the bare word has another meaning; the Vietnamese is the title),
            L = only in lower case (Msg 37: "Udāna" the book = Phật tự thuyết, "udāna" the aṅga = cảm hứng ngữ)
     sources (build/review/msg26/speech_vi_terms_sources.md, build/review/msg37/vi-terms.md): MC = Thích Minh Châu, Trường Bộ Kinh, the "Pāḷi
     (Vietnamese)" pairs of his text on SuttaCentral; SCT = SuttaCentral's Vietnamese sutta and book titles (Minh Châu);
     MCU = the Vietnamese word Minh Châu uses throughout his Trường Bộ for this Pāḷi word; DR = Gemini Deep Research
     report "Nissaya Pāḷi Terms in Vietnamese TTS" (its table and named sources); RD = the reader's own Vietnamese text. */
  // VI_TERMS:BEGIN generated by build/speech/make_vi_terms.py from build/speech/vi_terms.json (322 of 332 entries: those with speech = true); do not edit here
  // [Pāḷi forms (comma-separated, lower case), Nam Tông form, phổ thông form ('' = the same), flags, source,
  //  Vietnamese forms a bracketed gloss may have ('|'), id in vi_terms.json]
  const VI_TERMS = [
    ['bhagavā,bhagavant,bhagavantaṃ,bhagavato,bhagavatā', 'Thế Tôn', '', '', 'MCU 2455×, DR', 'thế tôn', 1],
    ['tathāgata,tathāgato,tathāgatassa', 'Như Lai', '', '', 'MCU 458×, SCT sn45.139, DR', 'như lai', 2],
    ['buddha,buddho', 'Phật', '', '', 'MCU 197×, SCT sn51.8', 'phật', 3],
    ['sammāsambuddha,sammāsambuddho', 'Chánh Đẳng Giác', '', '', 'MCU 304×, DR', 'chánh đẳng giác', 4],
    ['sammāsambodhi', 'Chánh Đẳng Giác', '', '', 'MCU', 'chánh đẳng giác', 5],
    ['arahant,arahanta,arahaṃ,arahā,arahat', 'A la hán', '', '', 'MCU 245×, SCT dhp90, DR', 'a la hán', 6],
    ['sugata,sugato', 'Thiện Thệ', '', '', 'MCU 88×', 'thiện thệ', 7],
    ['lokavidū', 'Thế Gian Giải', '', '', 'MCU 21×', 'thế gian giải', 8],
    ['bodhisatta,bodhisatto', 'Bồ tát', '', '', 'MCU 87×', 'bồ tát', 9],
    ['paccekabuddha', 'Độc Giác Phật', '', '', 'MCU', 'độc giác phật', 10],
    ['dhamma', 'Pháp', '', '', 'MC "Dhamma (Pháp)", SCT an10.138', 'pháp', 11],
    ['saddhamma', 'Diệu Pháp', '', '', 'SCT an7.94', 'diệu pháp', 12],
    ['saṅgha', 'Tăng', '', '', 'MCU 149× (Phật, Pháp, Tăng)', 'tăng', 13],
    ['bhikkhu,bhikkhū', 'Tỳ khưu', 'Tỳ kheo', '', 'MCU 1411× (Tỷ-kheo), SCT dhp360, DR (Nam Tông Tỳ-khưu)', 'tỳ khưu|tỳ kheo', 14],
    ['bhikkhunī,bhikkhuni', 'Tỳ khưu ni', 'Tỳ kheo ni', '', 'MCU 15× (Tỷ-kheo-ni), DR (Nam Tông Tỳ-khưu)', 'tỳ khưu ni|tỳ kheo ni', 15],
    ['nibbāna,nibbana', 'Níp bàn', 'Niết bàn', '', 'MCU 39×, SCT an4.179, DR (Nam Tông Níp-bàn)', 'níp bàn|niết bàn', 16],
    ['samaṇa', 'Sa môn', '', '', 'MC "Samaṇa (Sa môn)", MCU 766×', 'sa môn', 17],
    ['brāhmaṇa', 'Bà la môn', '', '', 'MC "Bràhmanà (Bà-la-môn)", MCU 1102×', 'bà la môn', 18],
    ['khattiya', 'Sát đế lỵ', '', '', 'MC, SCT sn1.14', 'sát đế lỵ', 19],
    ['sudda', 'Thủ đà la', '', '', 'MC', 'thủ đà la', 20],
    ['thera', 'Trưởng lão', '', '', 'MCU', 'trưởng lão', 21],
    ['āyasmā', 'Tôn giả', '', '', 'MCU 762×', 'tôn giả', 22],
    ['paribbājaka', 'du sĩ', '', '', 'MCU 130×', 'du sĩ', 23],
    ['tipiṭaka', 'Tam Tạng', '', '', 'DR (Tam Tạng Pāḷi–Việt)', 'tam tạng', 24],
    ['piṭaka', 'Tạng', '', '', 'SCT cp, pe', 'tạng', 25],
    ['vinaya', 'Luật', '', '', 'MCU 221×', 'luật', 26],
    ['abhidhamma', 'Vi Diệu Pháp', '', '', 'DR', 'vi diệu pháp', 27],
    ['sutta,suttanta', 'kinh', '', '', 'SCT (every title "Kinh …")', 'kinh', 28],
    ['aṭṭhakathā', 'Chú giải', '', '', 'DR', 'chú giải', 29],
    ['ṭīkā', 'Phụ chú giải', '', '', 'RD 16× "Phụ chú giải (Ṭīkā)"', 'phụ chú giải', 30],
    ['sumaṅgalavilāsinī', 'Chú giải Trường Bộ Kinh', '', '', 'DR', 'chú giải trường bộ kinh', 31],
    ['dīgha nikāya,dīghanikāya', 'Trường Bộ Kinh', '', '', 'SCT dn, DR', 'trường bộ kinh', 32],
    ['majjhima nikāya,majjhimanikāya', 'Trung Bộ Kinh', '', '', 'SCT mn', 'trung bộ kinh', 33],
    ['saṃyutta nikāya,saṃyuttanikāya', 'Tương Ưng Bộ Kinh', '', '', 'SCT sn', 'tương ưng bộ kinh', 34],
    ['aṅguttara nikāya,aṅguttaranikāya', 'Tăng Chi Bộ Kinh', '', '', 'SCT an', 'tăng chi bộ kinh', 35],
    ['khuddaka nikāya,khuddakanikāya', 'Tiểu Bộ Kinh', '', '', 'SCT kn', 'tiểu bộ kinh', 36],
    ['dīgha', 'Trường Bộ', '', 'N', 'SCT dn', 'trường bộ', 37],
    ['majjhima', 'Trung Bộ', '', 'N', 'SCT mn', 'trung bộ', 38],
    ['aṅguttara', 'Tăng Chi Bộ', '', 'N', 'SCT an', 'tăng chi bộ', 39],
    ['khuddakapāṭha', 'Kinh Tiểu tụng', '', '', 'SCT kp', 'kinh tiểu tụng', 40],
    ['dhammapada', 'Kinh Pháp Cú', '', '', 'SCT dhp', 'kinh pháp cú', 41],
    ['itivuttaka', 'Phật thuyết như vậy', '', 'N', 'TTPV (Nam Tông: Phật thuyết như vậy); SCT iti', 'phật thuyết như vậy', 42],
    ['suttanipāta,sutta nipāta', 'Kinh tập', '', '', 'SCT snp', 'kinh tập', 43],
    ['vimānavatthu', 'Chuyện Thiên cung', '', '', 'SCT vv', 'chuyện thiên cung', 44],
    ['petavatthu', 'Chuyện Ngạ quỷ', '', '', 'SCT pv', 'chuyện ngạ quỷ', 45],
    ['theragāthā', 'Trưởng lão kệ', 'Trưởng lão Tăng kệ', '', 'TTPV (Nam Tông: Trưởng lão kệ); SCT thag (phổ thông: Trưởng lão Tăn…', 'trưởng lão kệ|trưởng lão tăng kệ', 46],
    ['therīgāthā', 'Trưởng lão Ni kệ', '', '', 'TTPV (Nam Tông: Trưởng lão Ni kệ); SCT thig', 'trưởng lão ni kệ', 47],
    ['buddhavaṃsa', 'Phật sử', '', '', 'SCT bv', 'phật sử', 48],
    ['cariyāpiṭaka', 'Hạnh tạng', 'Sở hạnh tạng', '', 'TTPV (Nam Tông: Hạnh tạng); SCT cp (phổ thông: Sở hạnh tạng)', 'hạnh tạng|sở hạnh tạng', 49],
    ['jātaka', 'Bổn sanh', '', '', 'TTPV (Nam Tông: Bổn sanh); SCT ja (Chuyện Bổn sanh)', 'bổn sanh', 50],
    ['mahāniddesa', 'Đại Diễn giải', 'Đại nghĩa tích', '', 'TTPV (Nam Tông: Đại Diễn giải); SCT mnd (phổ thông: Đại nghĩa tích)', 'đại diễn giải|đại nghĩa tích', 51],
    ['cūḷaniddesa', 'Tiểu Diễn giải', 'Tiểu nghĩa tích', '', 'TTPV (Nam Tông: Tiểu Diễn giải); SCT cnd (phổ thông: Tiểu nghĩa tích)', 'tiểu diễn giải|tiểu nghĩa tích', 52],
    ['paṭisambhidāmagga', 'Phân tích Đạo', 'Vô ngại giải đạo', '', 'TTPV (Nam Tông: Phân tích Đạo); SCT ps (phổ thông: Vô ngại giải đạo)', 'phân tích đạo|vô ngại giải đạo', 53],
    ['netti,nettipakaraṇa', 'Cẩm nang học Phật', 'Dẫn Đạo luận', 'N', 'TTPV (Nam Tông: Cẩm nang học Phật); SCT ne (phổ thông: Dẫn Đạo luận)', 'cẩm nang học phật|dẫn đạo luận', 54],
    ['peṭakopadesa', 'Tam Tạng chỉ nam', 'Tạng Thích', '', 'TTPV (Nam Tông: Tam Tạng chỉ nam); SCT pe (phổ thông: Tạng Thích)', 'tam tạng chỉ nam|tạng thích', 55],
    ['milindapañha', 'Mi Tiên vấn đáp', '', '', 'TTPV (Nam Tông: Mi Tiên vấn đáp); SCT mil', 'mi tiên vấn đáp', 56],
    ['brahmajāla', 'Phạm Võng', '', 'S', 'SCT dn1, DR', 'phạm võng', 57],
    ['sāmaññaphala', 'Sa môn quả', '', 'S', 'SCT dn2', 'sa môn quả', 58],
    ['ambaṭṭha', 'A ma trú', '', 'SN', 'SCT dn3, MC', 'a ma trú', 59],
    ['soṇadaṇḍa', 'Chủng Đức', '', 'SN', 'SCT dn4, MC', 'chủng đức', 60],
    ['kūṭadanta', 'Cứu la đàn đầu', '', 'SN', 'SCT dn5', 'cứu la đàn đầu', 61],
    ['poṭṭhapāda', 'Bố sá bà lâu', '', 'SN', 'SCT dn9, MC', 'bố sá bà lâu', 62],
    ['subha', 'Tu bà', '', 'SN', 'SCT dn10', 'tu bà', 63],
    ['kevaṭṭa,kevaddha', 'Kiên Cố', '', 'SN', 'SCT dn11', 'kiên cố', 64],
    ['lohicca', 'Lô hi gia', '', 'SN', 'SCT dn12', 'lô hi gia', 65],
    ['tevijja', 'Tam minh', '', 'S', 'SCT dn13', 'tam minh', 66],
    ['mahāpadāna', 'Đại bổn', '', 'S', 'SCT dn14', 'đại bổn', 67],
    ['mahānidāna', 'Đại duyên', '', 'S', 'SCT dn15', 'đại duyên', 68],
    ['mahāparinibbāna', 'Đại Bát Niết Bàn', '', 'S', 'SCT dn16', 'đại bát niết bàn', 69],
    ['mahāsudassana', 'Đại Thiện Kiến', '', 'SN', 'SCT dn17, MC', 'đại thiện kiến', 70],
    ['janavasabha,janavāsabha', 'Xà ni sa', '', 'SN', 'SCT dn18, MC', 'xà ni sa', 71],
    ['mahāgovinda', 'Đại Điển Tôn', '', 'SN', 'SCT dn19, MC', 'đại điển tôn', 72],
    ['mahāsamaya', 'Đại hội', '', 'S', 'SCT dn20', 'đại hội', 73],
    ['sakkapañha', 'Đế thích sở vấn', '', 'S', 'SCT dn21', 'đế thích sở vấn', 74],
    ['mahāsatipaṭṭhāna', 'Đại Niệm xứ', '', 'S', 'SCT dn22', 'đại niệm xứ', 75],
    ['satipaṭṭhāna', 'Niệm xứ', '', 'S', 'SCT mn10', 'niệm xứ', 76],
    ['pāyāsi', 'Tệ túc', '', 'SN', 'SCT dn23, MC', 'tệ túc', 77],
    ['pāthika', 'Ba lê', '', 'SN', 'SCT dn24', 'ba lê', 78],
    ['udumbarika', 'Ưu đàm bà la', '', 'N', 'MC', 'ưu đàm bà la', 79],
    ['cakkavatti', 'Chuyển luân vương', '', '', 'MCU 101× (Chuyển luân)', 'chuyển luân vương', 80],
    ['cakkavatti', 'Kinh Chuyển luân Thánh vương Sư tử hống', '', 'O', 'SCT dn26', 'kinh chuyển luân thánh vương sư tử hống', 81],
    ['aggañña', 'Khởi thế nhân bổn', '', 'S', 'SCT dn27', 'khởi thế nhân bổn', 82],
    ['sampasādanīya', 'Tự hoan hỷ', '', 'S', 'SCT dn28', 'tự hoan hỷ', 83],
    ['pāsādika', 'Kinh Thanh tịnh', '', 'O', 'SCT dn29', 'kinh thanh tịnh', 84],
    ['lakkhaṇa', 'Kinh Tướng', '', 'O', 'SCT dn30', 'kinh tướng', 85],
    ['siṅgāla,siṅgālovāda', 'Kinh Giáo thọ Thi ca la việt', '', 'O', 'SCT dn31', 'kinh giáo thọ thi ca la việt', 86],
    ['siṅgāla,siṅgālaka', 'Thi ca la việt', '', 'N', 'SCT dn31, MC', 'thi ca la việt', 87],
    ['āṭānāṭiya', 'A sá nang chi', '', 'S', 'SCT dn32', 'a sá nang chi', 88],
    ['saṅgīti', 'Kinh Phúng tụng', '', 'O', 'SCT dn33', 'kinh phúng tụng', 89],
    ['dasuttara', 'Thập thượng', '', 'S', 'SCT dn34', 'thập thượng', 90],
    ['mūlapariyāya', 'Pháp Môn Căn Bản', '', 'S', 'SCT mn1', 'pháp môn căn bản', 91],
    ['dhammadāyāda', 'Thừa tự Pháp', '', 'S', 'SCT mn3', 'thừa tự pháp', 92],
    ['sammādiṭṭhi', 'Chánh tri kiến', '', 'S', 'SCT mn9', 'chánh tri kiến', 93],
    ['alagaddūpama,alagaddūpamā', 'Ví dụ con rắn', '', 'S', 'SCT mn22', 'ví dụ con rắn', 94],
    ['mahāvedalla', 'Đại kinh Phương quảng', '', 'O', 'SCT mn43', 'đại kinh phương quảng', 95],
    ['cūḷavedalla', 'Tiểu kinh Phương quảng', '', 'O', 'SCT mn44', 'tiểu kinh phương quảng', 96],
    ['devadūta', 'Thiên sứ', '', 'S', 'SCT mn130', 'thiên sứ', 97],
    ['maṅgala', 'Kinh Điềm Lành', '', 'O', 'SCT kp5', 'kinh điềm lành', 98],
    ['ratana', 'Kinh Châu Báu', '', 'O', 'SCT kp6', 'kinh châu báu', 99],
    ['mettā', 'Kinh Lòng Từ', '', 'O', 'SCT kp9', 'kinh lòng từ', 100],
    ['ānanda', 'A Nan', '', 'N', 'MC "Ānanda (A-nan)"', 'a nan', 101],
    ['mahākassapa', 'Đại Ca Diếp', '', 'N', 'DR; MC "Kassapa (Ca-diếp)"', 'đại ca diếp', 102],
    ['kassapa', 'Ca Diếp', '', 'N', 'MC, SCT sn12.9', 'ca diếp', 103],
    ['sāriputta', 'Xá Lợi Phất', '', 'N', 'MC, SCT sn8.6', 'xá lợi phất', 104],
    ['moggallāna', 'Mục Kiền Liên', '', 'N', 'MC, SCT sn8.10', 'mục kiền liên', 105],
    ['mahāmoggallāna', 'Đại Mục Kiền Liên', '', 'N', 'MC (Moggallāna), Mahā = Đại as in MC "Mahāsudassana (Đại Thiện Kiến)"', 'đại mục kiền liên', 106],
    ['upāli', 'Ưu Ba Ly', '', 'N', 'SCT mn56', 'ưu ba ly', 107],
    ['anuruddha', 'A Na Luật', '', 'N', 'SCT mn127', 'a na luật', 108],
    ['gotama,gotamo', 'Cù Đàm', '', 'N', 'MC "Gotama (Cù-đàm)", SCT sn12.10', 'cù đàm', 109],
    ['ajātasattu', 'A Xà Thế', '', 'N', 'MC', 'a xà thế', 110],
    ['bimbisāra', 'Tần Bà Ta La', '', 'N', 'MC', 'tần bà ta la', 111],
    ['pasenadi', 'Ba Tư Nặc', '', 'N', 'MC', 'ba tư nặc', 112],
    ['jīvaka', 'Kỳ Bà', '', 'N', 'MC', 'kỳ bà', 113],
    ['anāthapiṇḍika', 'Cấp Cô Độc', '', 'N', 'MC', 'cấp cô độc', 114],
    ['suddhodana', 'Tịnh Phạn', '', 'N', 'MC', 'tịnh phạn', 115],
    ['māyā', 'Ma Da', '', 'N', 'MC', 'ma da', 116],
    ['cunda', 'Thuần Đà', '', 'N', 'MC', 'thuần đà', 117],
    ['vipassī', 'Tỳ Bà Thi', '', 'N', 'MC, SCT sn12.4', 'tỳ bà thi', 118],
    ['sikhī', 'Thi Khí', '', 'N', 'MC', 'thi khí', 119],
    ['vessabhū', 'Tỳ Xá Bà', '', 'N', 'MC', 'tỳ xá bà', 120],
    ['kakusandha', 'Câu Lâu Tôn', '', 'N', 'MC', 'câu lâu tôn', 121],
    ['koṇāgamana,konāgamana', 'Câu Na Hàm', '', 'N', 'MC', 'câu na hàm', 122],
    ['nigaṇṭha nātaputta,nigaṇṭha nāṭaputta', 'Ni Kiền Tử', '', 'N', 'MC', 'ni kiền tử', 123],
    ['nigaṇṭha', 'Ni Kiền Tử', '', 'N', 'MC', 'ni kiền tử', 124],
    ['pūraṇa kassapa', 'Phú La Ca Diếp', '', 'N', 'MC', 'phú la ca diếp', 125],
    ['makkhali gosāla', 'Mạt Già Lê Cù Xá Lợi', '', 'N', 'MC', 'mạt già lê cù xá lợi', 126],
    ['ajita kesakambalī,ajita kesakambala', 'A Kỳ Đa Kỳ Xá Khâm Bà La', '', 'N', 'MC', 'a kỳ đa kỳ xá khâm bà la', 127],
    ['pakudha kaccāyana', 'Bà Phù Đà Ca Chiên Nê', '', 'N', 'MC', 'bà phù đà ca chiên nê', 128],
    ['vassakāra', 'Vũ Xá', '', 'N', 'MC', 'vũ xá', 129],
    ['mallikā', 'Mạt Lỵ', '', 'N', 'SCT sn3.8', 'mạt lỵ', 130],
    ['brahmā', 'Phạm thiên', '', '', 'MC "Brahmà (Phạm thiên)", MCU 366×', 'phạm thiên', 131],
    ['sakka', 'Đế Thích', '', 'N', 'MC, SCT sn40.10', 'đế thích', 132],
    ['māra', 'Ma vương', '', 'N', 'MCU 12×', 'ma vương', 133],
    ['yakkha', 'Dạ xoa', '', '', 'MC', 'dạ xoa', 134],
    ['gandhabba', 'Càn thát bà', '', '', 'MC', 'càn thát bà', 135],
    ['asura', 'A tu la', '', '', 'MC', 'a tu la', 136],
    ['kumbhaṇḍa', 'Cưu bàn trà', '', '', 'MC', 'cưu bàn trà', 137],
    ['dhataraṭṭha', 'Trì Quốc Thiên vương', '', 'N', 'MC', 'trì quốc thiên vương', 138],
    ['virūḷhaka', 'Tăng Trưởng Thiên vương', '', 'N', 'MC', 'tăng trưởng thiên vương', 139],
    ['virūpakkha', 'Quảng Mục Thiên vương', '', 'N', 'MC', 'quảng mục thiên vương', 140],
    ['vessavaṇa', 'Tỳ Sa Môn Thiên vương', '', 'N', 'MC', 'tỳ sa môn thiên vương', 141],
    ['tusita', 'Đâu suất', '', '', 'MC', 'đâu suất', 142],
    ['tāvatiṃsa', 'Tam thập tam thiên', '', '', 'MC', 'tam thập tam thiên', 143],
    ['yāma', 'Dạ ma', '', 'N', 'MC', 'dạ ma', 144],
    ['ābhassara', 'Quang Âm thiên', '', '', 'MC', 'quang âm thiên', 145],
    ['nimmānarati', 'Hóa Lạc thiên', '', '', 'MC', 'hóa lạc thiên', 146],
    ['paranimmitavasavattī,paranimmitavasavatti', 'Tha hóa tự tại thiên', '', '', 'MC', 'tha hóa tự tại thiên', 147],
    ['cātumahārājika', 'Tứ Thiên vương thiên', '', '', 'MC (Catumàràjikà)', 'tứ thiên vương thiên', 148],
    ['suddhāvāsa', 'Tịnh Cư thiên', '', '', 'MC', 'tịnh cư thiên', 149],
    ['akaniṭṭha', 'Sắc Cứu Kính thiên', '', '', 'MC', 'sắc cứu kính thiên', 150],
    ['subhakiṇha', 'Biến Tịnh thiên', '', '', 'MC', 'biến tịnh thiên', 151],
    ['avīci', 'A tỳ địa ngục', '', '', 'MC (Avidi)', 'a tỳ địa ngục', 152],
    ['rājagaha', 'Vương Xá', '', '', 'MC "Rājagaha (Vương Xá)" 8×, DR', 'vương xá', 153],
    ['sāvatthī,sāvatthi', 'Xá Vệ', '', '', 'MC 6×', 'xá vệ', 154],
    ['kusinārā', 'Câu Thi La', '', '', 'MC "Kusinàrà (Câu-thi-la)"', 'câu thi la', 155],
    ['vesālī', 'Tỳ Xá Ly', '', '', 'MC', 'tỳ xá ly', 156],
    ['kapilavatthu', 'Ca Tỳ La Vệ', '', '', 'MC 4×', 'ca tỳ la vệ', 157],
    ['bārāṇasī,bārāṇasi,bārānasī', 'Ba La Nại', '', '', 'MC', 'ba la nại', 158],
    ['magadha', 'Ma Kiệt Đà', '', '', 'MC 9×', 'ma kiệt đà', 159],
    ['kosala', 'Câu Tát La', '', 'N', 'MC 5×', 'câu tát la', 160],
    ['jambudīpa', 'Diêm Phù Đề', '', '', 'MC', 'diêm phù đề', 161],
    ['uttarakuru', 'Bắc Lô Châu', '', '', 'MC', 'bắc lô châu', 162],
    ['sineru,neru', 'Tu Di', '', 'N', 'MC (Neru)', 'tu di', 163],
    ['gijjhakūṭa', 'Linh Thứu', '', '', 'MC', 'linh thứu', 164],
    ['veḷuvana', 'Trúc Lâm', '', '', 'MC', 'trúc lâm', 165],
    ['jetavana', 'Kỳ Viên', '', '', 'MC, SCT sn1.48', 'kỳ viên', 166],
    ['campā', 'Chiêm Bà', '', 'N', 'MC', 'chiêm bà', 167],
    ['kosambī', 'Kiều Thương Di', '', '', 'MC', 'kiều thương di', 168],
    ['sāketa', 'Sa Kỳ', '', '', 'MC', 'sa kỳ', 169],
    ['vajjī', 'Bạt Kỳ', '', 'N', 'MC', 'bạt kỳ', 170],
    ['licchavī,licchavi', 'Ly Xa', '', 'N', 'MC', 'ly xa', 171],
    ['malla', 'Mạt La', '', 'N', 'MC', 'mạt la', 172],
    ['aṅga', 'Ương Già', '', 'N', 'MC', 'ương già', 173],
    ['kāsi', 'Ca Thi', '', 'N', 'MC', 'ca thi', 174],
    ['kuru', 'Câu Lâu', '', 'N', 'MC', 'câu lâu', 175],
    ['gaṅgā', 'sông Hằng', '', '', 'MC "Gangà (sông Hằng)"', 'sông hằng', 176],
    ['nerañjarā', 'Ni Liên Thiền', '', '', 'MC (Neranjara)', 'ni liên thiền', 177],
    ['uposatha', 'Bố tát', '', '', 'MC', 'bố tát', 178],
    ['pātimokkha', 'Ba la đề mộc xoa', '', '', 'MC', 'ba la đề mộc xoa', 179],
    ['saṅghāṭi', 'Tăng già lê', '', '', 'MC', 'tăng già lê', 180],
    ['saṅgīti', 'kiết tập', 'kết tập', '', 'DR (kiết tập, council sense)', 'kiết tập|kết tập', 181],
    ['jhāna', 'thiền', '', '', 'SCT an9.36, MCU 194×', 'thiền', 182],
    ['sīla', 'giới', '', '', 'SCT sn46.3', 'giới', 183],
    ['samādhi', 'định', '', '', 'MCU', 'định', 184],
    ['paññā', 'trí tuệ', '', '', 'SCT sn56.63', 'trí tuệ', 185],
    ['saddhā', 'lòng tin', '', '', 'SCT sn1.36', 'lòng tin', 186],
    ['taṇhā', 'khát ái', '', '', 'SCT sn1.63', 'khát ái', 187],
    ['khandha', 'uẩn', '', '', 'SCT sn18.10', 'uẩn', 188],
    ['abhiññā', 'thắng trí', '', '', 'SCT an4.254', 'thắng trí|thần thông', 189],
    ['samatha', 'tịnh chỉ', '', '', 'SCT an10.54', 'tịnh chỉ|thiền chỉ', 190],
    ['manasikāra', 'tác ý', '', '', 'SCT an11.8', 'tác ý', 191],
    ['iddhipāda', 'như ý túc', '', '', 'SCT sn43.7', 'như ý túc', 192],
    ['sekkha', 'hữu học', '', '', 'SCT sn45.13', 'hữu học', 193],
    ['saṃsāra', 'luân hồi', '', '', 'MCU 29×', 'luân hồi', 194],
    ['paṭiccasamuppāda', 'duyên khởi', '', '', 'MCU 9×', 'duyên khởi', 195],
    ['uttarimanussadhamma', 'thượng nhân pháp', '', '', 'SCT an6.77, MCU 7×', 'thượng nhân pháp', 196],
    ['sīhanāda', 'sư tử hống', '', '', 'SCT dn8, dn25, dn26', 'sư tử hống', 197],
    ['pāṇātipāta', 'sát sanh', '', '', 'MCU 60×', 'sát sanh', 198],
    ['adinnādāna', 'lấy của không cho', '', '', 'SCT sn56.72', 'lấy của không cho', 199],
    ['musāvāda', 'nói láo', '', '', 'SCT sn56.74', 'nói láo', 200],
    ['pharusavācā', 'lời thô ác', '', '', 'SCT sn56.76', 'lời thô ác', 201],
    ['samphappalāpa', 'lời phù phiếm', '', '', 'SCT sn56.77', 'lời phù phiếm', 202],
    ['pāḷi,pāli,pali', 'Pa li', '', '', 'Vietnamese spelling "Pali" (WP Kinh điển Pali; TP "Pali: Chữ Ba li")', 'pa li|ba li', 203],
    ['vinayapiṭaka,vinaya piṭaka', 'Tạng Luật', 'Luật tạng', '', 'TTPV "VINAYAPITAKA - TẠNG LUẬT"; WP Luật tạng; RD Tạng Luật 106×, L…', 'tạng luật|luật tạng', 204],
    ['suttantapiṭaka,suttanta piṭaka,suttapiṭaka,sutta piṭaka', 'Tạng Kinh', 'Kinh tạng', '', 'TTPV "SUTTANTAPITAKA - TẠNG KINH"; WP Tam tạng; RD Tạng Kinh 90×, K…', 'tạng kinh|kinh tạng', 205],
    ['abhidhammapiṭaka,abhidhamma piṭaka', 'Tạng Vi Diệu Pháp', 'Luận tạng', '', 'TTPV "ABHIDHAMMAPITAKA - TẠNG VI DIỆU PHÁP"; WP Luận tạng; RD Tạng…', 'tạng vi diệu pháp|luận tạng|vi diệu pháp tạng', 206],
    ['saṃyutta', 'Tương Ưng Bộ', '', 'N', 'TTPV "Samyuttanikāya & Tương Ưng Bộ"; SCT sn; RD Tương Ưng 282×', 'tương ưng bộ', 207],
    ['khuddaka', 'Tiểu Bộ', '', 'N', 'TTPV "Tiểu Bộ"; SCT kn; RD Tiểu Bộ 33×', 'tiểu bộ', 208],
    ['udāna', 'Phật tự thuyết', '', 'N', 'TTPV "Udānapāli & Phật Tự Thuyết"; SCT ud; WP Tiểu Bộ (kinh)', 'phật tự thuyết|cảm hứng ngữ', 209],
    ['udāna', 'cảm hứng ngữ', '', 'L', 'MC MN 22 (nine aṅgas: Kinh, Ứng tụng, Giải thuyết, Kệ tụng, Cảm hứn…', 'cảm hứng ngữ|tự thuyết', 210],
    ['itivuttaka', 'như thị ngữ', '', 'L', 'MC MN 22; RD 2×', 'như thị ngữ', 211],
    ['geyya', 'ứng tụng', '', '', 'MC MN 22; RD Ứng tụng 9×', 'ứng tụng|kỳ dạ', 212],
    ['veyyākaraṇa', 'giải thuyết', '', '', 'MC MN 22', 'giải thuyết|ký thuyết|thọ ký', 213],
    ['gāthā', 'kệ tụng', '', 'L', 'MC MN 22 (Kệ tụng); MCU kệ 84×', 'kệ tụng|kệ|bài kệ|kệ ngôn', 214],
    ['abbhutadhamma', 'vị tằng hữu pháp', '', '', 'MC MN 22, MN 123 title; RD Vị tằng hữu 4×', 'vị tằng hữu pháp', 215],
    ['vedalla', 'phương quảng', '', '', 'MC MN 22; SCT mn43/mn44 (Kinh Phương quảng); RD 4×', 'phương quảng', 216],
    ['pārājika,pārājikaṃ', 'Ba la di', '', '', 'WP Luật tạng (Ba-la-di, pi. pārājika); RD Ba-la-di 30×', 'ba la di|bất cộng trụ', 217],
    ['pārājikakaṇḍa', 'Chương Ba la di', '', '', 'RD "chương Ba-la-di" 4×; WP Luật tạng (Ba-la-di)', 'chương ba la di|phân tích giới tỳ khưu i', 218],
    ['pācittiya', 'Ưng đối trị', 'Ba dật đề', '', 'RD Ưng đối trị 8×; WP Luật tạng (Ba-dật-đề, pi. pācittiya)', 'ưng đối trị|ba dật đề', 219],
    ['saṅghādisesa', 'Tăng tàn', '', '', 'WP Luật tạng (Tăng tàn, pi. saṅghādisesa)', 'tăng tàn|tăng tàng', 220],
    ['bhikkhunīvibhaṅga', 'Phân tích Giới Tỳ khưu ni', '', '', 'TTPV "Pācittiyapāli bhikkhunī & Phân Tích Giới Tỳ Khưu Ni"', 'phân tích giới tỳ khưu ni', 221],
    ['mahāvagga', 'Đại Phẩm', '', 'N', 'TTPV "Mahāvaggapāli & Đại Phẩm"; SCT dn (Đại phẩm); RD 31×', 'đại phẩm', 222],
    ['cūḷavagga,cullavagga', 'Tiểu Phẩm', '', 'N', 'TTPV "Cullavaggapāli & Tiểu Phẩm"; RD 10×', 'tiểu phẩm', 223],
    ['parivāra', 'Tập Yếu', '', 'N', 'TTPV "Parivārapāli & Tập Yếu"; WP Luận tạng ("Parivara (Tập yếu)")', 'tập yếu', 224],
    ['dhammasaṅgaṇī,dhammasaṅgaṇi', 'Bộ Pháp Tụ', '', '', 'TTPV "Dhammasanganipakarana & Bộ Pháp Tụ"; RD Pháp Tụ 4×; thuvienho…', 'bộ pháp tụ', 225],
    ['vibhaṅga', 'Bộ Phân Tích', '', 'N', 'TTPV "Vibhangapakarana & Bộ Phân Tích"', 'bộ phân tích', 226],
    ['dhātukathā', 'Bộ Chất Ngữ', 'Bộ Nguyên Chất Ngữ', '', 'TTPV "Dhātukathā & Bộ Chất Ngữ"; thuvienhoasen Tipiṭaka chart ("Ngu…', 'bộ chất ngữ|bộ nguyên chất ngữ', 227],
    ['puggalapaññatti', 'Bộ Nhân Chế Định', '', '', 'TTPV "Puggalapaññattipāli & Bộ Nhân Chế Định"; RD 1×', 'bộ nhân chế định', 228],
    ['kathāvatthu', 'Bộ Ngữ Tông', 'Bộ Luận Sự', 'N', 'TTPV "Kathāvatthu & Bộ Ngữ Tông"; RD Ngữ Tông 3×; Northern "Luận Sự…', 'bộ ngữ tông|bộ luận sự', 229],
    ['yamaka', 'Bộ Song Đối', '', 'N', 'TTPV "Yamakapakarana & Bộ Song Đối"', 'bộ song đối', 230],
    ['paṭṭhāna', 'Bộ Vị Trí', '', 'N', 'TTPV "Patthānapakarana & Bộ Vị Trí"', 'bộ vị trí|phát thú', 231],
    ['apadāna', 'Thánh nhân ký sự', '', 'N', 'TTPV "Apadānapāli & Thánh Nhân Ký Sự"', 'thánh nhân ký sự', 232],
    ['visuddhimagga', 'Thanh Tịnh Đạo', '', '', 'WP Thanh tịnh đạo; RD 10×', 'thanh tịnh đạo', 233],
    ['samantapāsādikā', 'Chú giải Luật', '', '', 'descriptive, as DR Sumaṅgalavilāsinī → Chú giải Trường Bộ Kinh; WP…', 'chú giải luật', 234],
    ['papañcasūdanī', 'Chú giải Trung Bộ Kinh', '', '', 'descriptive, as DR Sumaṅgalavilāsinī; SCT mn (Trung Bộ Kinh)', 'chú giải trung bộ kinh', 235],
    ['sāratthappakāsinī', 'Chú giải Tương Ưng Bộ Kinh', '', '', 'descriptive, as DR Sumaṅgalavilāsinī; SCT sn', 'chú giải tương ưng bộ kinh', 236],
    ['manorathapūraṇī', 'Chú giải Tăng Chi Bộ Kinh', '', '', 'descriptive, as DR Sumaṅgalavilāsinī; SCT an', 'chú giải tăng chi bộ kinh', 237],
    ['aṭṭhasālinī', 'Chú giải Bộ Pháp Tụ', '', '', 'descriptive: the commentary on the Dhammasaṅgaṇī (TTPV Bộ Pháp Tụ)', 'chú giải bộ pháp tụ', 238],
    ['abhinavaṭīkā', 'Phụ chú giải mới', '', '', 'RD "Phụ chú giải mới" 548×', 'phụ chú giải mới', 239],
    ['purāṇaṭīkā', 'Phụ chú giải cũ', '', '', 'RD "Phụ chú giải cũ" 43×', 'phụ chú giải cũ', 240],
    ['bhāṇavāra', 'phần tụng', '', '', 'RD "phần tụng" 14×; MC DN title lines "Tụng phẩm"', 'phần tụng', 245],
    ['saṅgāyana', 'kiết tập', 'kết tập', '', 'as saṅgīti (DR kiết tập); RD kết tập 743×', 'kiết tập|kết tập', 246],
    ['paṭhamamahāsaṅgīti', 'Đại Kiết tập lần thứ nhất', 'Đại Kết tập lần thứ nhất', '', 'RD "Đại Kết tập" 71×, "Đại Kết tập lần thứ nhất"; WP Đại hội kết tậ…', 'đại kiết tập lần thứ nhất|đại kết tập lần thứ nhất', 247],
    ['sīhaḷa', 'Tích Lan', '', '', 'RD Tích Lan 4×; Vietnamese name of Sri Lanka', 'tích lan|sư tử quốc', 248],
    ['sīhaḷadīpa,sīhaḷadīpaṃ', 'đảo Tích Lan', '', '', 'RD; as sīhaḷa', 'đảo tích lan', 249],
    ['paṭhamajjhāna,paṭhamajjhānaṃ,paṭhamajjhāne,paṭhamajjhānena', 'sơ thiền', '', '', 'MCU sơ thiền 25× (Thiền thứ nhất 69×); RD 44×; WP Tứ thiền', 'sơ thiền|thiền thứ nhất', 250],
    ['dutiyajjhāna,dutiyajjhānaṃ,dutiyajjhāne,dutiyajjhānena', 'nhị thiền', '', '', 'MCU nhị thiền 15×; RD 3×; WP Tứ thiền', 'nhị thiền|thiền thứ hai', 251],
    ['tatiyajjhāna,tatiyajjhānaṃ,tatiyajjhāne,tatiyajjhānena', 'tam thiền', '', '', 'WP Tứ thiền (Sơ thiền, Nhị thiền, Tam thiền, Tứ thiền); MCU Thiền t…', 'tam thiền|thiền thứ ba', 252],
    ['catutthajjhāna,catutthajjhānaṃ,catutthajjhāne,catutthajjhānena', 'tứ thiền', '', '', 'MCU tứ thiền 15× (Thiền thứ tư 65×); RD 26×; WP Tứ thiền', 'tứ thiền|thiền thứ tư', 253],
    ['jhānasamāpatti', 'thiền chứng', '', '', 'RD thiền chứng 127×; MC MN 136 4×', 'thiền chứng', 254],
    ['samāpatti', 'thiền chứng', '', '', 'RD thiền chứng 127×; MC MN 136', 'thiền chứng|định|sự nhập định', 255],
    ['phalasamāpatti', 'quả định', '', '', 'RD quả định 9×', 'quả định|nhập thiền quả', 256],
    ['nirodhasamāpatti', 'Diệt thọ tưởng định', 'Diệt tận định', '', 'MCU Diệt thọ tưởng 48×; WP Tứ thiền ("Diệt tận định hay Diệt thọ tư…', 'diệt thọ tưởng định|diệt tận định', 257],
    ['ākāsānañcāyatana', 'Không vô biên xứ', '', '', 'MCU 94×; WP Tứ thiền', 'không vô biên xứ', 258],
    ['viññāṇañcāyatana', 'Thức vô biên xứ', '', '', 'MCU 97×', 'thức vô biên xứ', 259],
    ['ākiñcaññāyatana', 'Vô sở hữu xứ', '', '', 'MCU 114×', 'vô sở hữu xứ', 260],
    ['nevasaññānāsaññāyatana', 'Phi tưởng phi phi tưởng xứ', '', '', 'MCU 96×', 'phi tưởng phi phi tưởng xứ', 261],
    ['āruppa', 'vô sắc', '', '', 'RD "các thiền vô sắc"; MCU vô sắc', 'vô sắc', 262],
    ['brahmavihāra', 'Phạm trú', '', '', 'MCU 5× (MN 83); RD 5×', 'phạm trú|tứ vô lượng', 263],
    ['vipassanā,vipassanaṃ', 'minh sát', 'tuệ quán', '', 'RD minh sát 99×, tuệ quán 17×; MCU tuệ quán 18× (MN 131-134), MN 14…', 'minh sát|tuệ quán', 264],
    ['vipassanāñāṇa', 'tuệ minh sát', 'tuệ quán', '', 'as vipassanā; RD', 'tuệ minh sát|tuệ quán', 265],
    ['vipassanābhāvanā', 'thiền minh sát', 'tu tập tuệ quán', '', 'as vipassanā; RD', 'thiền minh sát|tu tập tuệ quán', 266],
    ['kammaṭṭhāna,kammaṭṭhānaṃ,kammaṭṭhānāni', 'đề mục thiền', '', '', 'RD 79×', 'đề mục thiền|nghiệp xứ', 267],
    ['kasiṇa', 'biến xứ', '', '', 'MCU 10× (MN 77); RD 30×', 'biến xứ|đề mục kasiṇa', 268],
    ['sotāpanna,sotāpanno,sotāpannā', 'Tu đà hoàn', 'Dự lưu', '', 'WP Tu-đà-hoàn (Sino-Vietnamese, also Nam Tông; Nam Tông also Tu-đà-…', 'tu đà hoàn|dự lưu|tu đà huờn', 270],
    ['sotāpatti', 'Tu đà hoàn', 'Dự lưu', '', 'as sotāpanna', 'tu đà hoàn|dự lưu', 271],
    ['sotāpattimagga', 'Tu đà hoàn đạo', 'Dự lưu đạo', '', 'as sotāpanna; MC "Thánh đạo"', 'tu đà hoàn đạo|dự lưu đạo', 272],
    ['sotāpattiphala', 'Tu đà hoàn quả', 'Dự lưu quả', '', 'as sotāpanna', 'tu đà hoàn quả|dự lưu quả', 273],
    ['sakadāgāmī,sakadāgāmi', 'Tư đà hàm', 'Nhất lai', '', 'WP Tư-đà-hàm; MCU Nhất lai 27×; RD Nhất lai 14×', 'tư đà hàm|nhất lai', 274],
    ['anāgāmī,anāgāmi', 'A na hàm', 'Bất lai', '', 'WP A-na-hàm; MCU Bất lai 10×; RD Bất lai 18×', 'a na hàm|bất lai', 275],
    ['anāgāmiphala', 'A na hàm quả', 'Bất lai quả', '', 'as anāgāmī', 'a na hàm quả|bất lai quả', 276],
    ['arahatta,arahattaṃ', 'A la hán quả', '', '', 'MCU A-la-hán quả 4×; RD', 'a la hán quả', 277],
    ['arahattamagga', 'A la hán đạo', '', '', 'as arahatta', 'a la hán đạo', 278],
    ['arahattaphala', 'A la hán quả', '', '', 'MCU 4×', 'a la hán quả', 279],
    ['maggaphala', 'đạo quả', '', '', 'RD đạo quả 16×', 'đạo quả', 280],
    ['maggañāṇa', 'đạo trí', '', '', 'RD; Nam Tông Abhidhamma (đạo trí, quả trí)', 'đạo trí', 281],
    ['puthujjana,puthujjanā,puthujjano', 'phàm phu', '', '', 'MCU 92× (DN 1 28×); RD 123×', 'phàm phu', 282],
    ['asekkha,asekha', 'vô học', '', '', 'MCU 45×', 'vô học', 283],
    ['ariyasacca,ariyasaccāni', 'Thánh đế', '', '', 'MCU 54×; RD 22×', 'thánh đế', 284],
    ['ariyasāvaka,ariyasāvakā', 'Thánh đệ tử', '', '', 'MCU 182×', 'thánh đệ tử', 285],
    ['bojjhaṅga,bojjhaṅgā', 'giác chi', '', '', 'MCU 186× (MN 118); WP Thất giác chi', 'giác chi', 286],
    ['sammappadhāna', 'chánh cần', '', '', 'MCU 13×; WP Tứ chính cần', 'chánh cần', 287],
    ['bodhipakkhiya', 'bồ đề phần', '', '', 'MCU 1× (DN 16); WP Bồ-đề phần', 'bồ đề phần', 288],
    ['nīvaraṇa,nīvaraṇā', 'triền cái', '', '', 'MCU 88×', 'triền cái', 289],
    ['saṃyojana,saṃyojanāni', 'kiết sử', '', '', 'MCU 238×', 'kiết sử', 290],
    ['anusaya,anusayā', 'tùy miên', '', '', 'MCU 132×', 'tùy miên', 291],
    ['āsava', 'lậu hoặc', '', '', 'MCU 402×', 'lậu hoặc', 292],
    ['āsavakkhaya', 'lậu tận', '', '', 'MCU 57×', 'lậu tận', 293],
    ['āsavakkhayañāṇa', 'lậu tận trí', '', '', 'MCU 22×', 'lậu tận trí', 294],
    ['kilesa,kilesā', 'phiền não', '', '', 'MCU 123×; RD', 'phiền não', 295],
    ['vimutti', 'giải thoát', '', '', 'MCU 915×', 'giải thoát', 296],
    ['vimuttiñāṇadassana', 'giải thoát tri kiến', '', '', 'MCU 11× (MN 32)', 'giải thoát tri kiến', 297],
    ['sakkāyadiṭṭhi', 'thân kiến', '', '', 'MCU 26×', 'thân kiến', 298],
    ['nāmarūpa,nāmarūpaṃ', 'danh sắc', '', '', 'MCU 105×; RD', 'danh sắc', 299],
    ['brahmacariya,brahmacariyaṃ', 'Phạm hạnh', '', '', 'MCU 713×', 'phạm hạnh', 300],
    ['sabbaññutañāṇa,sabbaññutaññāṇa,sabbaññutaññāṇaṃ,sabbaññutañāṇena,sabbaññutaññāṇena', 'trí Toàn giác', 'Nhất thiết trí', '', 'RD trí Toàn giác 187×, Nhất thiết trí 104×; MCU Nhất thiết trí 4× (…', 'trí toàn giác|nhất thiết trí', 301],
    ['sabbaññū', 'bậc Toàn giác', 'bậc Nhất thiết trí', '', 'RD Toàn giác 291×; MCU Nhất thiết trí', 'bậc toàn giác|bậc nhất thiết trí', 302],
    ['pāramī,pāramiyo,pāramitā', 'ba la mật', '', '', 'RD ba-la-mật 886× (also "pāramī (ba-la-mật)"); WP Ba-la-mật-đa, Thậ…', 'ba la mật|pháp độ', 303],
    ['mettā,mettaṃ', 'tâm từ', '', 'L', 'RD tâm từ 132×, lòng từ 40×; MCU tâm từ 23×; SCT kp9 (Lòng Từ)', 'tâm từ|lòng từ|từ', 304],
    ['karuṇā', 'lòng bi', '', '', 'RD lòng bi 123×; WP Tứ vô lượng (bi)', 'lòng bi|bi|tâm bi', 305],
    ['muditā', 'tùy hỷ', '', '', 'MCU tùy hỷ 51×; RD 16×; WP Tứ vô lượng (hỷ)', 'tùy hỷ|hỷ', 306],
    ['upekkhā', 'xả', '', '', 'MCU Xả 646×; WP Tứ vô lượng', 'xả', 307],
    ['dhammacakkappavattana,dhammacakkappavattanaṃ', 'Chuyển Pháp Luân', '', '', 'RD 26×; MCU 5×; SCT sn56.11 (Kinh Chuyển Pháp Luân)', 'chuyển pháp luân', 308],
    ['dhammacakka,dhammacakkaṃ', 'Pháp luân', '', '', 'MCU 10×', 'pháp luân', 309],
    ['bodhimaṇḍa,bodhimaṇḍaṃ', 'Bồ đề đạo tràng', '', '', 'RD Bồ-đề đạo tràng 34×', 'bồ đề đạo tràng', 310],
    ['pariyatti', 'pháp học', '', '', 'RD Pháp học 181× (also "Pháp học (pariyatti)")', 'pháp học', 311],
    ['paṭipatti', 'pháp hành', '', '', 'RD 30×', 'pháp hành', 312],
    ['paṭivedha', 'pháp thành', '', '', 'RD 4×', 'pháp thành|thông đạt', 313],
    ['sāsana', 'giáo pháp', '', '', 'RD giáo pháp 368×', 'giáo pháp|phật giáo|giáo huấn', 314],
    ['paṭisambhidā', 'vô ngại giải', '', '', 'RD Vô Ngại Giải 30×; SCT ps (Vô ngại giải đạo)', 'vô ngại giải|phân tích', 315],
    ['satthā,satthāraṃ', 'Bậc Đạo Sư', '', '', 'MCU Bậc Đạo Sư 206×; RD Đạo Sư 204×', 'bậc đạo sư', 316],
    ['vijjācaraṇasampanna,vijjācaraṇasampanno', 'Minh Hạnh Túc', '', '', 'MCU 51× (DN 2, DN 4)', 'minh hạnh túc', 317],
    ['purisadammasārathi', 'Điều Ngự Trượng Phu', '', '', 'MCU 50×', 'điều ngự trượng phu', 318],
    ['satthā devamanussānaṃ', 'Thiên Nhân Sư', '', '', 'MCU 36×', 'thiên nhân sư', 319],
    ['dasabala', 'Thập Lực', '', 'N', 'RD Thập Lực 39×', 'thập lực', 320],
    ['sāmaṇera,sāmaṇero', 'Sa di', '', '', 'MCU 32× (MN 125); RD Sa-di 27×', 'sa di', 321],
    ['devadatta', 'Đề Bà Đạt Đa', '', 'N', 'MC "Devadatta (Đề-bà-đạt-đa)"; WP Đề-bà-đạt-đa', 'đề bà đạt đa', 322],
    ['rāhula', 'La Hầu La', '', 'N', 'MC "Rāhula (La-hầu-la)"; WP La-hầu-la', 'la hầu la', 323],
    ['dīpaṅkara', 'Nhiên Đăng', '', 'N', 'RD Nhiên Đăng 2×; Vietnamese name of the Buddha Dīpaṅkara', 'nhiên đăng', 324],
    ['asoka,dhammāsoka', 'A Dục', '', 'N', 'MC "Asoka (A-dục)" (a monk of that name, DN 14); WP A-dục vương', 'a dục', 325],
    ['buddhaghosa', 'Phật Âm', '', 'N', 'WP Phật Âm (pi. Buddhaghosa)', 'phật âm|giác âm', 326],
    ['nāḷandā,nāḷandaṃ,nālandā', 'Na Lan Đà', '', 'N', 'WP Nalanda (phiên âm Hán-Việt Na-lan-đà)', 'na lan đà', 327]
  ];
  // VI_TERMS:END
  // "form" or "form form" -> [{nt, pt, name, lower, src, id, alts}]: Msg 37 a list, so that one form can be a name with a
  // capital and a word in lower case (Udāna / udāna); a two-word form is also found written as one word (dīghanikāya)
  const VI_TERM = new Map();
  let VI_TERM_MAXW = 1;
  VI_TERMS.forEach(([forms, nt, pt, fl, src, alts, id]) => {
    const add = (k, v) => {
      const l = VI_TERM.get(k) || [];
      if (!l.some(x => x.name === v.name && x.lower === v.lower)) l.push(v);
      VI_TERM.set(k, l); VI_TERM_MAXW = Math.max(VI_TERM_MAXW, k.split(' ').length);
    };
    const as = new Set(String(alts || '').split('|').filter(Boolean));
    const e = { nt, pt: pt || nt, name: fl.includes('N'), lower: fl.includes('L'), src, id, alts: as };
    const kinh = x => /^(Kinh|Đại kinh|Tiểu kinh)\b/.test(x) ? x : 'Kinh ' + x;
    forms.split(',').forEach(f => {
      f = low(f.trim());
      const t = { nt: kinh(nt), pt: kinh(pt || nt), name: false, lower: false, src, id, alts: as };
      if (fl.includes('O')) { add(f + 'sutta', t); add(f + ' sutta', t); return; }
      add(f, e);
      if (f.includes(' ')) add(f.replace(/ /g, ''), e);
      if (fl.includes('S')) { add(f + 'sutta', t); add(f + ' sutta', t); }
    });
  });
  // a word before a Pāḷi word that shows the commentary is talking about the word itself: keep the Pāḷi
  const VI_WORDTALK = new Set(['từ', 'chữ', 'tiếng', 'thuật', 'ngữ']);
  // words after which a bracketed Pāḷi word is part of the sentence, not a gloss ("ở (Rājagaha)", "gọi là (Bhagavā)")
  const VI_FUNC = new Set(('ở trong tại là bằng về đến của với cho như và hay hoặc chữ tiếng rằng thì mà do bởi vì theo nơi ' +
    'các những một này kia ấy đó gọi nói có không được bị sẽ đã đang khi nếu tức nghĩa câu đoạn phần sách bộ kinh').split(' '));

  /* text prepared for the voice (speech only) */
  const EN_ABBR = [                                            // Dhamma.Gift respell.py (MIT), EN_ABBR
    [/\bVens\.?(?=\s+[A-ZĀĪŪÑ])/g, 'Venerables'], [/\bVen\.?(?=\s+[A-ZĀĪŪÑ])/g, 'Venerable'],
    [/\bi\.\s?e\.,?/g, 'that is,'], [/\be\.\s?g\.,?/g, 'for example,'], [/\bI\.\s?e\.,?/g, 'That is,'], [/\bE\.\s?g\.,?/g, 'For example,'],
    [/\betc\.(?=\s*[,;:)])/g, 'et cetera'], [/\betc\./g, 'et cetera.'], [/\bcf\./g, 'compare'], [/\blit\./g, 'literally'], [/\bSkt\./g, 'Sanskrit']];
  const isRoman = w => /^[IVXLCDM]+$/.test(w);
  // the two Vietnamese traditions, applied to the Vietnamese words of the text as well (speech only), so the listener hears
  // one form throughout: the translation itself writes Tỳ-khưu (Nam Tông) but Niết-bàn (phổ thông)
  const VI_VARIANT = {
    namtong: [[/(?<![\p{L}\p{M}])([Nn])iết bàn(?![\p{L}\p{M}])/gu, (m, n) => n + 'íp bàn'], [/(?<![\p{L}\p{M}])([Tt])[ỳỷ] kheo(?![\p{L}\p{M}])/gu, (m, t) => t + 'ỳ khưu']],
    phothong: [[/(?<![\p{L}\p{M}])([Nn])íp bàn(?![\p{L}\p{M}])/gu, (m, n) => n + 'iết bàn'], [/(?<![\p{L}\p{M}])([Tt])[ỳỷ] khưu(?![\p{L}\p{M}])/gu, (m, t) => t + 'ỳ kheo']]
  };
  function viPrep(src, vocab, mode, removed) {
    // 0. Msg 37: Ð (U+00D0, Icelandic eth, old Vietnamese fonts) is the Vietnamese Đ (U+0110); ð likewise đ
    src = src.replace(/\u00d0/g, '\u0110').replace(/\u00f0/g, '\u0111');
    // 1. a bracketed Pāḷi gloss right after a Vietnamese phrase is not read: "Chú giải (Aṭṭhakathā)" -> "Chú giải"
    //    (Msg 37 vi-brackets: `removed` receives [offset, length] of every piece taken out, for build/vi_brackets.js)
    src = src.replace(/([\p{L}\p{M}]+)(\s*)\(([^()"“”‘’'\d]{1,80})\)/gu, (all, prev, sp, inner, off) => {
      const ws = inner.match(/[\p{L}\p{M}]+/gu) || [];
      if (!ws.length || !/^[\p{L}\p{M}\s,;\-–]+$/u.test(inner)) return all;
      if (!ws.every(w => judge(w, 'vi', vocab) === 2 || VI_TERM.has(low(w)))) return all;
      if (judge(prev, 'vi', vocab) || VI_FUNC.has(low(prev))) return all;
      if (removed) removed.push([off + prev.length, all.length - prev.length]);
      return prev;
    });
    // 2. hyphens inside words are read as pauses: Tỳ-kheo -> Tỳ kheo
    src = src.replace(/([\p{L}\p{M}])-(?=\p{L})/gu, '$1 ');
    (VI_VARIANT[mode || 'namtong'] || []).forEach(([rx, f]) => { src = src.replace(rx, f); });
    // 3. ALL-CAPS words are read as letters: a heading in capitals -> sentence case (not single short words: AI, DN)
    src = src.replace(/(?<![\p{L}\p{M}])\p{Lu}[\p{Lu}\p{M}]+(?:[ \t,]+\p{Lu}[\p{Lu}\p{M}]*)*(?![\p{L}\p{M}])/gu, run => {
      const ws = run.match(/[\p{L}\p{M}]+/gu);
      if (ws.length < 2 && ws[0].length < 4) return run;
      if (ws.every(isRoman)) return run;
      let first = true;
      return run.replace(/[\p{L}\p{M}]+/gu, w => {
        if (isRoman(w)) return w;
        const l = w.toLocaleLowerCase('vi');
        const o = first ? l[0].toLocaleUpperCase('vi') + l.slice(1) : l;
        first = false; return o;
      });
    });
    return src;
  }

  /* ---------------- voices ---------------- */
  const bcp = c => c === 'mm' ? 'my' : c;
  const langOf = v => String((v && v.lang) || '').replace(/_/g, '-').toLowerCase();   // Android reports hi_IN
  function voiceList(opts) {
    if (opts && opts.voices) return opts.voices;
    try { return (root.speechSynthesis && root.speechSynthesis.getVoices()) || []; } catch (e) { return []; }
  }
  function voicesFor(lang, opts) {
    const c = bcp(lang);
    // Msg 28: entries with no language or with "undefined" in the name (Edge 150 regression, July 2026) are skipped
    return Array.from(voiceList(opts)).filter(v => v && !/undefined/i.test(String(v.name || '') + ' ' + langOf(v)) && langOf(v).split('-')[0] === c);
  }
  function hindiOn(lang, opts) {
    const l = bcp(lang);
    /* Msg 31: never for Vietnamese (Jansen, 24 Dec 2026: the Nam Tông and phổ thông readings are excellent, the Hindi voice
       must not be used); the own-script languages keep their own voice; Hindi text is read by the Hindi voice anyway.
       Msg 33 (Jansen: "in the Set menu we allow people to set the Hifihe reading if they want"): Vietnamese gets Hifihe only
       when the reader chooses it in Set (opts.hindi === true).
       Msg 35 (Jansen, 25 Dec 2026): Vietnamese gets Hifihe by default like the other languages; its own voice only when
       the reader chooses it in Set (opts.hindi === false). */
    if (l === 'hi' || OWN_SCRIPT.has(l)) return false;
    const set = opts && opts.hindi != null ? opts.hindi : API.useHindi;
    if (set === false) return false;
    if (set === 'auto' && OWN_VOICE.has(l)) return false;           // Msg 32/35: only ja keeps its own voice
    return voicesFor('hi', opts).length > 0;
  }
  const hindiStyleOf = opts => {                                  // 'hifihe' (default) | 'finalA' (24 Dec) | 'plain'
    const s = (opts && opts.hindiStyle) || API.hindiStyle;
    return s === 'plain' || s === 'finalA' || s === 'roman' ? s : 'hifihe';
  };
  function toDevanagari(word, style) {
    // Msg 37 (pali-audio): 'roman' keeps the Pāḷi run as written, so a pre-made clip can be found by its text
    // (site/js/paliclips.js); a run without a clip is then turned into Hifihe by PaliClips.live()
    if (style === 'roman') return word;
    if (style === 'plain') return convert(word, 'dv');
    if (style === 'finalA') return convert(word, 'dv', { finalA: true });
    return hifihe(word);
  }

  /* the section's vocabulary, normalised once per Set (plan() is called for every sentence) */
  const VOC = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  function vocabOf(v) {
    if (!v) return null;
    if (VOC && typeof v === 'object' && VOC.has(v)) return VOC.get(v);
    const n = new Set(Array.from(v, low));
    if (VOC && typeof v === 'object') VOC.set(v, n);
    return n;
  }

  /* ---------------- plan ---------------- */
  function plan(text, opts) {
    opts = opts || {};
    const lang = opts.lang || 'en', l = bcp(lang);
    let src = norm(text);
    if (!src) return [];
    const route = opts.route || 'auto';
    if (route === 'off') return speakableParts([{ text: src, lang }]);
    // Msg 31: route 'hindi' forces Hifihe for every language except the own-script languages (Msg 35: Vietnamese too)
    const toHindi = route === 'hindi' ? !OWN_SCRIPT.has(l) : route === 'respell' ? false : hindiOn(lang, opts);
    const hStyle = hindiStyleOf(opts);
    const vocab = vocabOf(opts.vocab);
    if (!opts.pali) {
      if (l === 'vi') src = viPrep(src, vocab, opts.viTerms || API.viTerms, opts.viRemoved);
      else if (l === 'en') EN_ABBR.forEach(([rx, full]) => { src = src.replace(rx, full); });
    }

    // 1. cut into words and gaps
    const segs = [], re = /[\p{L}\p{M}]+/gu; let last = 0, m;
    while ((m = re.exec(src))) {
      if (m.index > last) segs.push({ t: src.slice(last, m.index) });
      segs.push({ t: m[0], w: true });
      last = m.index + m[0].length;
    }
    if (last < src.length) segs.push({ t: src.slice(last) });

    // 2. which words are Pāḷi
    segs.forEach(s => {
      if (!s.w) return;
      if (opts.pali) { s.p = paliShape(low(s.t)) ? 2 : 0; return; }
      const h = DIAC.test(s.t) ? hybrid(s.t, l) : null;
      if (h) { s.p = 2; s.hyb = h; return; }                    // Msg 33: Aṭṭhakathě, Theravādy, Nibbānou
      s.p = judge(s.t, l, vocab);
      if (!s.p && LATIN.has(l) && l !== 'vi' && /s$/i.test(s.t) && s.t.length > 4) {   // English-style plurals: suttas, devas
        const core = s.t.slice(0, -1), j = judge(core, l, vocab);
        if (j === 2) { s.p = 2; s.core = core; s.suf = s.t.slice(-1); }
      }
    });
    // a weak word joins a run of Pāḷi words (sacchikatvā ca)
    const words = segs.map((s, i) => s.w ? i : -1).filter(i => i >= 0);
    /* A word of the reader's language (stop list: English "so", "to", "there") is Pāḷi only inside a Pāḷi quotation: a word
       with Pāḷi diacritics stands next to it with only a space between, and on its other side stands either another Pāḷi
       word (space only) or no word at all (punctuation, a quote mark, the end): "evaṃ me sutaṃ", "“so bhagavā". It passes
       nothing on. "went to Sāriputta" stays English. A short section word that is not an ordinary word (ca, hi, pi) joins
       across commas too and can pass it on (pana ca hi). */
    const linked = (a, b, re) => segs.slice(Math.min(a, b) + 1, Math.max(a, b)).every(x => re.test(x.t));
    const SP = /^\s+$/;
    const stopSet = STOPSET[l];
    words.forEach(i => { const s = segs[i]; s.p0 = s.p; s.dia = DIAC.test(s.t); s.stop = s.p === 1 && !!stopSet && stopSet.has(low(s.t)); });
    for (let changed = true; changed;) {
      changed = false;
      words.forEach((i, k) => {
        const s = segs[i]; if (s.p !== 1) return;
        const L = words[k - 1], R = words[k + 1];
        let yes;
        if (s.stop) {
          // before it: "free" only after an opening quote, bracket or colon (not at the start: "La Brahmajāla" stays Italian)
          const gapL = L == null ? segs.slice(0, i).map(x => x.t).join('') : segs.slice(L + 1, i).map(x => x.t).join('');
          const a = L != null && linked(i, L, SP) ? (segs[L].p0 === 2 ? (segs[L].dia ? 'dia' : 'pali') : 'word') : /[“"‘'«(\[:—–]/.test(gapL) ? 'free' : 'word';
          const b = R == null || !linked(i, R, SP) ? 'free' : segs[R].p0 === 2 ? (segs[R].dia ? 'dia' : 'pali') : 'word';
          yes = (a === 'dia' || b === 'dia') && a !== 'word' && b !== 'word';
        } else yes = [L, R].some(j => j != null && segs[j].p === 2 && !segs[j].stop && linked(i, j, JOIN_SEP));
        if (yes) { s.p = 2; changed = true; }
      });
    }

    // 2b. Vietnamese: well-known names, titles and terms are read in their Vietnamese form (VI_TERMS). Not inside a Pāḷi
    // quotation (a Pāḷi word that is not a listed term stands next to it), not when the commentary talks about the word
    // itself ('từ "Bhagavā"', a word alone in quotation marks).
    const termMode = l === 'vi' && !opts.pali ? (opts.viTerms || API.viTerms || 'namtong') : 'off';
    if (termMode !== 'off') {
      const keyAt = (k, n) => {
        const idx = words.slice(k, k + n);
        if (idx.length < n || !idx.slice(1).every((j, q) => linked(idx[q], j, SP))) return null;
        return idx.map(j => low(segs[j].t)).join(' ');
      };
      const isTerm = k => {
        if (k < 0 || k >= words.length) return false;
        for (let n = 1; n <= VI_TERM_MAXW; n++) for (let s = Math.max(0, k - n + 1); s <= k; s++) if (VI_TERM.has(keyAt(s, n))) return true;
        return false;
      };
      for (let k = 0; k < words.length; k++) {
        for (let n = VI_TERM_MAXW; n >= 1; n--) {                  // longest phrases first (Msg 37)
          const key = keyAt(k, n), list = key && VI_TERM.get(key);
          if (!list) continue;
          const i = words[k], z = words[k + n - 1], first = segs[i];
          const cap = /^\p{Lu}/u.test(first.t);
          const e = list.find(x => (!x.name || cap) && (!x.lower || !cap));   // N: only with a capital; L: only in lower case
          if (!e) continue;
          const before = i > 0 && !segs[i - 1].w ? segs[i - 1].t : '', after = segs[z + 1] && !segs[z + 1].w ? segs[z + 1].t : '';
          if (/[“"‘']\s*$/.test(before) && /^\s*[”"’']/.test(after)) break;
          const L = words[k - 1], R = words[k + n];
          const nextTo = j => j != null && linked(j, j === L ? i : z, SP);
          if (nextTo(L) && VI_WORDTALK.has(low(segs[L].t))) break;
          if ((nextTo(L) && segs[L].p === 2 && !isTerm(k - 1)) || (nextTo(R) && segs[R].p === 2 && !isTerm(k + n))) break;
          let rep = termMode === 'phothong' ? e.pt : e.nt;
          const full = rep, rw = rep.split(' ');
          let pre = [];
          // the words before the term already say the start of the Vietnamese form: "kinh Brahmajāla", Msg 37 also two words
          // ("Chú giải Aṭṭhasālinī" -> "Chú giải Bộ Pháp Tụ", not "Chú giải Chú giải Bộ Pháp Tụ")
          for (let m = rw.length - 1; m >= 1; m--) {
            const pw = words.slice(Math.max(0, k - m), k);
            if (pw.length === m && pw.every((j, q) => low(segs[j].t) === low(rw[q]) && linked(j, q < m - 1 ? pw[q + 1] : i, SP))) { rep = rw.slice(m).join(' '); pre = pw; break; }
          }
          const bare = rep;
          if (/^\p{Lu}/u.test(first.t) && /^\p{Ll}/u.test(rep)) rep = rep[0].toUpperCase() + rep.slice(1);
          // Msg 37: the Pāḷi term followed by its Vietnamese gloss in brackets, the gloss being one of the term's Vietnamese
          // forms ("vipassanā (tuệ quán)", "pāramī (ba-la-mật)"): only the gloss is said, the form the page chose.
          // Msg 37 vi-brackets (Jansen, 25 Dec 2026: every listed term on screen as "Pāḷi (Vietnamese)"): a part of the
          // bracket (cut at , ;) that contains one of the forms as whole words counts too ("Bhagavā (Đức Thế Tôn)",
          // "pāramī (ba-la-mật, pháp độ)"), and so does the form with the words before it ("Chú giải Aṭṭhasālinī (Chú giải
          // Bộ Pháp Tụ)": then the words before it are not said either, so nothing is said twice)
          let glossed = false, gEnd = -1;
          if (segs[z + 1] && !segs[z + 1].w && /^\s*\(\s*$/.test(segs[z + 1].t)) {
            const chunks = [[]]; let j = z + 2, nw = 0;
            while (segs[j] && (segs[j].w || /^[\s,;]+$/.test(segs[j].t)) && nw < 16) {
              if (segs[j].w) { chunks[chunks.length - 1].push(low(segs[j].t)); nw++; } else if (/[,;]/.test(segs[j].t)) chunks.push([]);
              j++;
            }
            if (nw && segs[j] && !segs[j].w && /^\s*\)/.test(segs[j].t)) {
              gEnd = j;
              const fn = x => low(x).replace(/[-\s]+/g, ' ').trim();
              const fullL = fn(full), forms = new Set([...(e.alts || []), fullL, fn(bare)].filter(Boolean));
              for (const c of chunks) {
                const cs = ' ' + c.join(' ') + ' ';
                if ([...forms].some(f => cs.includes(' ' + f + ' '))) {
                  glossed = true;
                  if (pre.length && cs.includes(' ' + fullL + ' ')) pre.forEach(q => { segs[q].rep = ''; segs[q].p = 0; });
                  break;
                }
              }
              // a short gloss of the page made only of words of one form ("paññā (tuệ)" for trí tuệ, "Dīgha Nikāya (Trường Bộ)")
              if (!glossed && chunks.length === 1 && chunks[0].length && chunks[0].length <= 3 &&
                  [...forms].some(f => { const fw = f.split(' '); return chunks[0].every(w => fw.includes(w)); })) glossed = true;
            }
          }
          // the gloss is Vietnamese: its words never go to the Pāḷi voice ("Kassapa (Ca Diếp)": "Ca" is also Pāḷi ca)
          if (glossed) { rep = ''; for (let q = z + 2; q < gEnd; q++) if (segs[q].w) segs[q].p = 0; }
          if (opts.termLog) opts.termLog.push(e.id);
          if (opts.termSpans) opts.termSpans.push({ k, n, id: e.id, form: full, pre: pre.length, glossed });
          first.rep = rep; first.p = 0;
          for (let j = i + 1; j <= z; j++) { if (segs[j].w) { segs[j].rep = ''; segs[j].p = 0; } else segs[j].t = ''; }
          k += n - 1;
          break;
        }
      }
    }

    // 3. say them
    const parts = [];
    const push = (t, lg) => { if (!t) return; const p = parts[parts.length - 1]; if (p && p.lang === lg) p.text += t; else parts.push({ text: t, lang: lg }); };
    const rsOpt = { vocab, groups: opts.groups || 0 };
    segs.forEach((s, i) => {
      if (s.w && s.rep != null) { push(s.rep, lang); return; }
      if (s.w && s.p === 2 && s.hyb) {                           // Msg 33: a Pāḷi word with an ending of the reader's language
        if (toHindi) push(toDevanagari(hybPali(s.hyb), hStyle), 'hi');
        else push(respell(s.hyb.pre, lang, rsOpt) + s.hyb.end, lang);
        return;
      }
      if (s.w && s.p === 2) {
        const core = s.core || s.t;
        if (toHindi) push(toDevanagari(core, hStyle), 'hi');
        else if (l === 'hi' && route !== 'respell') push(toDevanagari(core, hStyle), lang);   // Msg 31: Hindi text, Hifihe too
        else push(respell(core, lang, rsOpt) + (s.suf || ''), lang);
        return;
      }
      if (!s.w && toHindi) {                                     // a gap between two Pāḷi words stays with the Hindi voice
        const prev = segs[i - 1], next = segs[i + 1];
        if (prev && next && prev.p === 2 && next.p === 2 && JOIN_SEP.test(s.t)) { push(s.t, 'hi'); return; }
      }
      if (!s.w && opts.pali && (l === 'my')) { push(s.t.replace(/\./g, '။').replace(/[,;]/g, '၊'), lang); return; }
      push(s.t, lang);
    });
    const out = [];                                              // drop parts that are only spaces, then merge again
    parts.forEach(p => { if (!p.text.trim() && parts.length > 1) return; const q = out[out.length - 1]; if (q && q.lang === p.lang) q.text += p.text; else out.push({ text: p.text, lang: p.lang }); });
    // a Pāḷi word read in Vietnamese and its Vietnamese gloss in brackets: once ("Rājagaha (Vương Xá)" -> "Vương Xá")
    if (termMode !== 'off') out.forEach(p => { p.text = p.text.replace(/(?<![\p{L}\p{M}])([\p{L}\p{M}][\p{L}\p{M} ]*?) \(\1\)/giu, '$1'); });
    // Msg 37 vi-brackets: the same phrase of 2-8 words said again at once, with only brackets between ("Chú giải Dīgha Nikāya
    // (Trường Bộ Kinh) (Sumaṅgalavilāsinī (Chú giải Trường Bộ Kinh))" -> "Chú giải Trường Bộ Kinh" once)
    if (termMode !== 'off') out.forEach(p => { if (p.lang === lang && /[()]/.test(p.text)) p.text = onceAcrossBrackets(p.text); });
    return speakableParts(out);
  }

  /* Msg 32 guardrail (Jansen, 24 Dec 2026: after Hifihe read "(ganthaparisamāpana" the English voice said "closing
     parenthesis dot", and "dot" after "Kaccāyana-saṅkhepa"): nothing but words reaches a voice. Brackets, quotation marks,
     ‥ * † ※ ¶ and the [AI: mark are taken out; an apostrophe stays only inside a word (don't, l'homme); a piece never starts
     with punctuation (".", ")." left over after a Pāḷi word); a piece without a letter or digit is dropped. Tested over
     every text of every section in every language (build/tests/palispeech_corpus_test.js). */
  // Msg 33: also + and = (the grammar notes write "vītaṃ + malaṃ"; Jansen: punctuation is never read aloud)
  const NOT_SAID = /[()[\]{}«»“”„‟"「」『』【】〈〉《》（）［］｛｝*†‡※‥¶§|_~^`<>+=＋＝]/g;
  const LEAD_P = /^[\s.,;:!?…।॥။၊、。，．：；！？·\-–—\/\\]+/u;
  function onceAcrossBrackets(t) {
    const ws = [], re = /[\p{L}\p{M}]+/gu; let m;
    while ((m = re.exec(t))) ws.push([m.index, m.index + m[0].length, m[0].toLocaleLowerCase('vi')]);
    const gapOk = (a, b) => /^[\s()]*$/.test(t.slice(a, b)), cut = [];
    for (let i = 0; i < ws.length; i++) {
      for (let n = Math.min(8, Math.floor((ws.length - i) / 2)); n >= 2; n--) {
        let ok = true;
        for (let q = 0; q < n && ok; q++) ok = ws[i + q][2] === ws[i + n + q][2];
        for (let q = 0; q < 2 * n - 1 && ok; q++) ok = gapOk(ws[i + q][1], ws[i + q + 1][0]);
        if (!ok || !/[()]/.test(t.slice(ws[i + n - 1][1], ws[i + n][0]))) continue;
        cut.push([ws[i + n][0], ws[i + 2 * n - 1][1]]); i += 2 * n - 1; break;
      }
    }
    for (const [a, b] of cut.reverse()) t = t.slice(0, a) + t.slice(b);
    return t;
  }
  function speakable(t) {
    let s = String(t).replace(/\[AI:\s*/g, ' ').replace(NOT_SAID, ' ');
    s = s.replace(/['‘’‚‹›]/g, (q, i, all) => /[\p{L}\p{M}]/u.test(all[i - 1] || '') && /[\p{L}\p{M}]/u.test(all[i + 1] || '') ? q : ' ');
    s = s.replace(LEAD_P, '').replace(/\s+/g, ' ').replace(/\s+([.,;:!?…।॥။၊、。，])/gu, '$1').trim();
    return /[\p{L}\p{N}]/u.test(s) ? s : '';
  }
  function speakableParts(parts) {
    const out = [];
    parts.forEach(p => {
      const t = speakable(p.text); if (!t) return;
      const q = out[out.length - 1];
      if (q && q.lang === p.lang) q.text += ' ' + t; else out.push({ text: t, lang: p.lang });
    });
    return out;
  }

  /* Msg 33 (Jansen's review, 24 Dec 2026): Set -> Read aloud -> "Pāḷi read by: Hifihe (adjusted Hindi) / <language> voice".
     Offered only for the languages whose own voice reads Pāḷi acceptably (not English, German, Italian; not Hindi), and only
     when the device has a voice for the language and a Hindi voice. The value is the default; the reader's choice is passed
     to plan() as opts.hindi (true = Hifihe, false = the language's own voice and respelling). Msg 35: vi 'hifihe'. */
  const PALI_CHOICE = { fr: 'hifihe', cs: 'hifihe', ru: 'hifihe', vi: 'hifihe', ja: 'own' };

  const API = {
    plan, voicesFor, convert, respell, syllabify, tokens, hifihe: w => hifihe(low(w)),
    isPali: (tok, lang, vocab) => judge(tok, bcp(lang || 'en'), vocabOf(vocab)) === 2,
    hindiAvailable: opts => voicesFor('hi', opts).length > 0,
    // 'auto' = Hifihe for every language except ja (Msg 32; Msg 35: vi too) when the device has a Hindi voice; true = also
    // for ja; false = never.
    useHindi: 'auto',
    usesHifihe: (lang, opts) => { const l = bcp(lang || 'en'); return l === 'hi' || hindiOn(l, Object.assign({}, opts)); },
    PALI_CHOICE,
    // Msg 33: can the reader choose who reads the Pāḷi words in this language on this device? (opts.voices for the tests)
    paliChoice: (lang, opts) => { const l = bcp(lang || 'en'); return !!PALI_CHOICE[l] && voicesFor(l, opts).length > 0 && voicesFor('hi', opts).length > 0; },
    hindiStyle: 'hifihe',      // Msg 31: 'hifihe' (final a held + inner a written out + final ṃ as म्), 'finalA' (24 Dec), 'plain'
    viTerms: 'namtong',        // Vietnamese reading: 'namtong' (Tỳ khưu, Níp bàn), 'phothong' (Tỳ kheo, Niết bàn), 'off' (respell all)
    VI_TERMS, viPrep: (t, vocab, mode) => viPrep(norm(t), vocabOf(vocab), mode),
    LANGS: ['en', 'fr', 'de', 'it', 'cs', 'hu', 'ru', 'hi', 'mr', 'bn', 'ta', 'si', 'th', 'km', 'ja', 'vi', 'my'],
    version: '2026-12-25 msg35'
  };
  root.PaliSpeech = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
