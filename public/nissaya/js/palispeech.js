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
     [Pāḷi forms (comma-separated, lower case), Nam Tông form, phổ thông form ('' = the same), flags, source]
     flags: N = a name (only when written with a capital), S = also "<form>sutta" / "<form> sutta" -> "Kinh <Vietnamese>",
            O = only as "<form>sutta" / "<form> sutta" (the bare word has another meaning; the Vietnamese is the title)
     sources (build/review/msg26/speech_vi_terms_sources.md): MC = Thích Minh Châu, Trường Bộ Kinh, the "Pāḷi
     (Vietnamese)" pairs of his text on SuttaCentral; SCT = SuttaCentral's Vietnamese sutta and book titles (Minh Châu);
     MCU = the Vietnamese word Minh Châu uses throughout his Trường Bộ for this Pāḷi word; DR = Gemini Deep Research
     report "Nissaya Pāḷi Terms in Vietnamese TTS" (its table and named sources); RD = the reader's own Vietnamese text. */
  const VI_TERMS = [
    // the Buddha, his epithets, the Teaching
    ['bhagavā,bhagavant,bhagavantaṃ,bhagavato,bhagavatā', 'Thế Tôn', '', '', 'MCU 2455×, DR'],
    ['tathāgata,tathāgato,tathāgatassa', 'Như Lai', '', '', 'MCU 458×, SCT sn45.139, DR'],
    ['buddha,buddho', 'Phật', '', '', 'MCU 197×, SCT sn51.8'],
    ['sammāsambuddha,sammāsambuddho', 'Chánh Đẳng Giác', '', '', 'MCU 304×, DR'],
    ['sammāsambodhi', 'Chánh Đẳng Giác', '', '', 'MCU'],
    ['arahant,arahanta,arahaṃ,arahā,arahat', 'A la hán', '', '', 'MCU 245×, SCT dhp90, DR'],
    ['sugata,sugato', 'Thiện Thệ', '', '', 'MCU 88×'],
    ['lokavidū', 'Thế Gian Giải', '', '', 'MCU 21×'],
    ['bodhisatta,bodhisatto', 'Bồ tát', '', '', 'MCU 87×'],
    ['paccekabuddha', 'Độc Giác Phật', '', '', 'MCU'],
    ['dhamma', 'Pháp', '', '', 'MC "Dhamma (Pháp)", SCT an10.138'],
    ['saddhamma', 'Diệu Pháp', '', '', 'SCT an7.94'],
    ['saṅgha', 'Tăng', '', '', 'MCU 149× (Phật, Pháp, Tăng)'],
    ['bhikkhu,bhikkhū', 'Tỳ khưu', 'Tỳ kheo', '', 'MCU 1411× (Tỷ-kheo), SCT dhp360, DR (Nam Tông Tỳ-khưu)'],
    ['bhikkhunī,bhikkhuni', 'Tỳ khưu ni', 'Tỳ kheo ni', '', 'MCU 15× (Tỷ-kheo-ni), DR (Nam Tông Tỳ-khưu)'],
    ['nibbāna,nibbana', 'Níp bàn', 'Niết bàn', '', 'MCU 39×, SCT an4.179, DR (Nam Tông Níp-bàn)'],
    ['samaṇa', 'Sa môn', '', '', 'MC "Samaṇa (Sa môn)", MCU 766×'],
    ['brāhmaṇa', 'Bà la môn', '', '', 'MC "Bràhmanà (Bà-la-môn)", MCU 1102×'],
    ['khattiya', 'Sát đế lỵ', '', '', 'MC, SCT sn1.14'],
    ['sudda', 'Thủ đà la', '', '', 'MC'],
    ['thera', 'Trưởng lão', '', '', 'MCU'],
    ['āyasmā', 'Tôn giả', '', '', 'MCU 762×'],
    ['paribbājaka', 'du sĩ', '', '', 'MCU 130×'],
    // texts
    ['tipiṭaka', 'Tam Tạng', '', '', 'DR (Tam Tạng Pāḷi–Việt)'],
    ['piṭaka', 'Tạng', '', '', 'SCT cp, pe'],
    ['vinaya', 'Luật', '', '', 'MCU 221×'],
    ['abhidhamma', 'Vi Diệu Pháp', '', '', 'DR'],
    ['sutta,suttanta', 'kinh', '', '', 'SCT (every title "Kinh …")'],
    ['aṭṭhakathā', 'Chú giải', '', '', 'DR'],
    ['ṭīkā', 'Phụ chú giải', '', '', 'RD 16× "Phụ chú giải (Ṭīkā)"'],
    ['sumaṅgalavilāsinī', 'Chú giải Trường Bộ Kinh', '', '', 'DR'],
    ['dīgha nikāya,dīghanikāya', 'Trường Bộ Kinh', '', '', 'SCT dn, DR'],
    ['majjhima nikāya,majjhimanikāya', 'Trung Bộ Kinh', '', '', 'SCT mn'],
    ['saṃyutta nikāya,saṃyuttanikāya', 'Tương Ưng Bộ Kinh', '', '', 'SCT sn'],
    ['aṅguttara nikāya,aṅguttaranikāya', 'Tăng Chi Bộ Kinh', '', '', 'SCT an'],
    ['khuddaka nikāya,khuddakanikāya', 'Tiểu Bộ Kinh', '', '', 'SCT kn'],
    ['dīgha', 'Trường Bộ', '', 'N', 'SCT dn'],
    ['majjhima', 'Trung Bộ', '', 'N', 'SCT mn'],
    ['aṅguttara', 'Tăng Chi Bộ', '', 'N', 'SCT an'],
    ['khuddakapāṭha', 'Kinh Tiểu tụng', '', '', 'SCT kp'],
    ['dhammapada', 'Kinh Pháp Cú', '', '', 'SCT dhp'],
    ['itivuttaka', 'Phật thuyết như vậy', '', '', 'SCT iti'],
    ['suttanipāta,sutta nipāta', 'Kinh tập', '', '', 'SCT snp'],
    ['vimānavatthu', 'Chuyện Thiên cung', '', '', 'SCT vv'],
    ['petavatthu', 'Chuyện Ngạ quỷ', '', '', 'SCT pv'],
    ['theragāthā', 'Trưởng lão Tăng kệ', '', '', 'SCT thag'],
    ['therīgāthā', 'Trưởng lão Ni kệ', '', '', 'SCT thig'],
    ['buddhavaṃsa', 'Phật sử', '', '', 'SCT bv'],
    ['cariyāpiṭaka', 'Sở hạnh tạng', '', '', 'SCT cp'],
    ['jātaka', 'Bổn sanh', '', '', 'SCT ja (Chuyện Bổn sanh)'],
    ['mahāniddesa', 'Đại nghĩa tích', '', '', 'SCT mnd'],
    ['cūḷaniddesa', 'Tiểu nghĩa tích', '', '', 'SCT cnd'],
    ['paṭisambhidāmagga', 'Vô ngại giải đạo', '', '', 'SCT ps'],
    ['netti,nettipakaraṇa', 'Dẫn Đạo luận', '', 'N', 'SCT ne'],
    ['peṭakopadesa', 'Tạng Thích', '', '', 'SCT pe'],
    ['milindapañha', 'Mi Tiên vấn đáp', '', '', 'SCT mil'],
    // sutta titles (Trường Bộ and others named in the commentaries)
    ['brahmajāla', 'Phạm Võng', '', 'S', 'SCT dn1, DR'],
    ['sāmaññaphala', 'Sa môn quả', '', 'S', 'SCT dn2'],
    ['ambaṭṭha', 'A ma trú', '', 'SN', 'SCT dn3, MC'],
    ['soṇadaṇḍa', 'Chủng Đức', '', 'SN', 'SCT dn4, MC'],
    ['kūṭadanta', 'Cứu la đàn đầu', '', 'SN', 'SCT dn5'],
    ['poṭṭhapāda', 'Bố sá bà lâu', '', 'SN', 'SCT dn9, MC'],
    ['subha', 'Tu bà', '', 'SN', 'SCT dn10'],
    ['kevaṭṭa,kevaddha', 'Kiên Cố', '', 'SN', 'SCT dn11'],
    ['lohicca', 'Lô hi gia', '', 'SN', 'SCT dn12'],
    ['tevijja', 'Tam minh', '', 'S', 'SCT dn13'],
    ['mahāpadāna', 'Đại bổn', '', 'S', 'SCT dn14'],
    ['mahānidāna', 'Đại duyên', '', 'S', 'SCT dn15'],
    ['mahāparinibbāna', 'Đại Bát Niết Bàn', '', 'S', 'SCT dn16'],
    ['mahāsudassana', 'Đại Thiện Kiến', '', 'SN', 'SCT dn17, MC'],
    ['janavasabha,janavāsabha', 'Xà ni sa', '', 'SN', 'SCT dn18, MC'],
    ['mahāgovinda', 'Đại Điển Tôn', '', 'SN', 'SCT dn19, MC'],
    ['mahāsamaya', 'Đại hội', '', 'S', 'SCT dn20'],
    ['sakkapañha', 'Đế thích sở vấn', '', 'S', 'SCT dn21'],
    ['mahāsatipaṭṭhāna', 'Đại Niệm xứ', '', 'S', 'SCT dn22'],
    ['satipaṭṭhāna', 'Niệm xứ', '', 'S', 'SCT mn10'],
    ['pāyāsi', 'Tệ túc', '', 'SN', 'SCT dn23, MC'],
    ['pāthika', 'Ba lê', '', 'SN', 'SCT dn24'],
    ['udumbarika', 'Ưu đàm bà la', '', 'N', 'MC'],
    ['cakkavatti', 'Chuyển luân vương', '', '', 'MCU 101× (Chuyển luân)'],
    ['cakkavatti', 'Kinh Chuyển luân Thánh vương Sư tử hống', '', 'O', 'SCT dn26'],
    ['aggañña', 'Khởi thế nhân bổn', '', 'S', 'SCT dn27'],
    ['sampasādanīya', 'Tự hoan hỷ', '', 'S', 'SCT dn28'],
    ['pāsādika', 'Kinh Thanh tịnh', '', 'O', 'SCT dn29'],
    ['lakkhaṇa', 'Kinh Tướng', '', 'O', 'SCT dn30'],
    ['siṅgāla,siṅgālovāda', 'Kinh Giáo thọ Thi ca la việt', '', 'O', 'SCT dn31'],
    ['siṅgāla,siṅgālaka', 'Thi ca la việt', '', 'N', 'SCT dn31, MC'],
    ['āṭānāṭiya', 'A sá nang chi', '', 'S', 'SCT dn32'],
    ['saṅgīti', 'Kinh Phúng tụng', '', 'O', 'SCT dn33'],
    ['dasuttara', 'Thập thượng', '', 'S', 'SCT dn34'],
    ['mūlapariyāya', 'Pháp Môn Căn Bản', '', 'S', 'SCT mn1'],
    ['dhammadāyāda', 'Thừa tự Pháp', '', 'S', 'SCT mn3'],
    ['sammādiṭṭhi', 'Chánh tri kiến', '', 'S', 'SCT mn9'],
    ['alagaddūpama,alagaddūpamā', 'Ví dụ con rắn', '', 'S', 'SCT mn22'],
    ['mahāvedalla', 'Đại kinh Phương quảng', '', 'O', 'SCT mn43'],
    ['cūḷavedalla', 'Tiểu kinh Phương quảng', '', 'O', 'SCT mn44'],
    ['devadūta', 'Thiên sứ', '', 'S', 'SCT mn130'],
    ['maṅgala', 'Kinh Điềm Lành', '', 'O', 'SCT kp5'],
    ['ratana', 'Kinh Châu Báu', '', 'O', 'SCT kp6'],
    ['mettā', 'Kinh Lòng Từ', '', 'O', 'SCT kp9'],
    // people
    ['ānanda', 'A Nan', '', 'N', 'MC "Ānanda (A-nan)"'],
    ['mahākassapa', 'Đại Ca Diếp', '', 'N', 'DR; MC "Kassapa (Ca-diếp)"'],
    ['kassapa', 'Ca Diếp', '', 'N', 'MC, SCT sn12.9'],
    ['sāriputta', 'Xá Lợi Phất', '', 'N', 'MC, SCT sn8.6'],
    ['moggallāna', 'Mục Kiền Liên', '', 'N', 'MC, SCT sn8.10'],
    ['mahāmoggallāna', 'Đại Mục Kiền Liên', '', 'N', 'MC (Moggallāna), Mahā = Đại as in MC "Mahāsudassana (Đại Thiện Kiến)"'],
    ['upāli', 'Ưu Ba Ly', '', 'N', 'SCT mn56'],
    ['anuruddha', 'A Na Luật', '', 'N', 'SCT mn127'],
    ['gotama,gotamo', 'Cù Đàm', '', 'N', 'MC "Gotama (Cù-đàm)", SCT sn12.10'],
    ['ajātasattu', 'A Xà Thế', '', 'N', 'MC'],
    ['bimbisāra', 'Tần Bà Ta La', '', 'N', 'MC'],
    ['pasenadi', 'Ba Tư Nặc', '', 'N', 'MC'],
    ['jīvaka', 'Kỳ Bà', '', 'N', 'MC'],
    ['anāthapiṇḍika', 'Cấp Cô Độc', '', 'N', 'MC'],
    ['suddhodana', 'Tịnh Phạn', '', 'N', 'MC'],
    ['māyā', 'Ma Da', '', 'N', 'MC'],
    ['cunda', 'Thuần Đà', '', 'N', 'MC'],
    ['vipassī', 'Tỳ Bà Thi', '', 'N', 'MC, SCT sn12.4'],
    ['sikhī', 'Thi Khí', '', 'N', 'MC'],
    ['vessabhū', 'Tỳ Xá Bà', '', 'N', 'MC'],
    ['kakusandha', 'Câu Lâu Tôn', '', 'N', 'MC'],
    ['koṇāgamana,konāgamana', 'Câu Na Hàm', '', 'N', 'MC'],
    ['nigaṇṭha nātaputta,nigaṇṭha nāṭaputta', 'Ni Kiền Tử', '', 'N', 'MC'],
    ['nigaṇṭha', 'Ni Kiền Tử', '', 'N', 'MC'],
    ['pūraṇa kassapa', 'Phú La Ca Diếp', '', 'N', 'MC'],
    ['makkhali gosāla', 'Mạt Già Lê Cù Xá Lợi', '', 'N', 'MC'],
    ['ajita kesakambalī,ajita kesakambala', 'A Kỳ Đa Kỳ Xá Khâm Bà La', '', 'N', 'MC'],
    ['pakudha kaccāyana', 'Bà Phù Đà Ca Chiên Nê', '', 'N', 'MC'],
    ['vassakāra', 'Vũ Xá', '', 'N', 'MC'],
    ['mallikā', 'Mạt Lỵ', '', 'N', 'SCT sn3.8'],
    // gods and beings
    ['brahmā', 'Phạm thiên', '', '', 'MC "Brahmà (Phạm thiên)", MCU 366×'],
    ['sakka', 'Đế Thích', '', 'N', 'MC, SCT sn40.10'],
    ['māra', 'Ma vương', '', 'N', 'MCU 12×'],
    ['yakkha', 'Dạ xoa', '', '', 'MC'],
    ['gandhabba', 'Càn thát bà', '', '', 'MC'],
    ['asura', 'A tu la', '', '', 'MC'],
    ['kumbhaṇḍa', 'Cưu bàn trà', '', '', 'MC'],
    ['dhataraṭṭha', 'Trì Quốc Thiên vương', '', 'N', 'MC'],
    ['virūḷhaka', 'Tăng Trưởng Thiên vương', '', 'N', 'MC'],
    ['virūpakkha', 'Quảng Mục Thiên vương', '', 'N', 'MC'],
    ['vessavaṇa', 'Tỳ Sa Môn Thiên vương', '', 'N', 'MC'],
    ['tusita', 'Đâu suất', '', '', 'MC'],
    ['tāvatiṃsa', 'Tam thập tam thiên', '', '', 'MC'],
    ['yāma', 'Dạ ma', '', 'N', 'MC'],
    ['ābhassara', 'Quang Âm thiên', '', '', 'MC'],
    ['nimmānarati', 'Hóa Lạc thiên', '', '', 'MC'],
    ['paranimmitavasavattī,paranimmitavasavatti', 'Tha hóa tự tại thiên', '', '', 'MC'],
    ['cātumahārājika', 'Tứ Thiên vương thiên', '', '', 'MC (Catumàràjikà)'],
    ['suddhāvāsa', 'Tịnh Cư thiên', '', '', 'MC'],
    ['akaniṭṭha', 'Sắc Cứu Kính thiên', '', '', 'MC'],
    ['subhakiṇha', 'Biến Tịnh thiên', '', '', 'MC'],
    ['avīci', 'A tỳ địa ngục', '', '', 'MC (Avidi)'],
    // places
    ['rājagaha', 'Vương Xá', '', '', 'MC "Rājagaha (Vương Xá)" 8×, DR'],
    ['sāvatthī,sāvatthi', 'Xá Vệ', '', '', 'MC 6×'],
    ['kusinārā', 'Câu Thi La', '', '', 'MC "Kusinàrà (Câu-thi-la)"'],
    ['vesālī', 'Tỳ Xá Ly', '', '', 'MC'],
    ['kapilavatthu', 'Ca Tỳ La Vệ', '', '', 'MC 4×'],
    ['bārāṇasī,bārāṇasi,bārānasī', 'Ba La Nại', '', '', 'MC'],
    ['magadha', 'Ma Kiệt Đà', '', '', 'MC 9×'],
    ['kosala', 'Câu Tát La', '', 'N', 'MC 5×'],
    ['jambudīpa', 'Diêm Phù Đề', '', '', 'MC'],
    ['uttarakuru', 'Bắc Lô Châu', '', '', 'MC'],
    ['sineru,neru', 'Tu Di', '', 'N', 'MC (Neru)'],
    ['gijjhakūṭa', 'Linh Thứu', '', '', 'MC'],
    ['veḷuvana', 'Trúc Lâm', '', '', 'MC'],
    ['jetavana', 'Kỳ Viên', '', '', 'MC, SCT sn1.48'],
    ['campā', 'Chiêm Bà', '', 'N', 'MC'],
    ['kosambī', 'Kiều Thương Di', '', '', 'MC'],
    ['sāketa', 'Sa Kỳ', '', '', 'MC'],
    ['vajjī', 'Bạt Kỳ', '', 'N', 'MC'],
    ['licchavī,licchavi', 'Ly Xa', '', 'N', 'MC'],
    ['malla', 'Mạt La', '', 'N', 'MC'],
    ['aṅga', 'Ương Già', '', 'N', 'MC'],
    ['kāsi', 'Ca Thi', '', 'N', 'MC'],
    ['kuru', 'Câu Lâu', '', 'N', 'MC'],
    ['gaṅgā', 'sông Hằng', '', '', 'MC "Gangà (sông Hằng)"'],
    ['nerañjarā', 'Ni Liên Thiền', '', '', 'MC (Neranjara)'],
    // practice and teaching
    ['uposatha', 'Bố tát', '', '', 'MC'],
    ['pātimokkha', 'Ba la đề mộc xoa', '', '', 'MC'],
    ['saṅghāṭi', 'Tăng già lê', '', '', 'MC'],
    ['saṅgīti', 'kiết tập', 'kết tập', '', 'DR (kiết tập, council sense)'],
    ['jhāna', 'thiền', '', '', 'SCT an9.36, MCU 194×'],
    ['sīla', 'giới', '', '', 'SCT sn46.3'],
    ['samādhi', 'định', '', '', 'MCU'],
    ['paññā', 'trí tuệ', '', '', 'SCT sn56.63'],
    ['saddhā', 'lòng tin', '', '', 'SCT sn1.36'],
    ['taṇhā', 'khát ái', '', '', 'SCT sn1.63'],
    ['khandha', 'uẩn', '', '', 'SCT sn18.10'],
    ['abhiññā', 'thắng trí', '', '', 'SCT an4.254'],
    ['samatha', 'tịnh chỉ', '', '', 'SCT an10.54'],
    ['manasikāra', 'tác ý', '', '', 'SCT an11.8'],
    ['iddhipāda', 'như ý túc', '', '', 'SCT sn43.7'],
    ['sekkha', 'hữu học', '', '', 'SCT sn45.13'],
    ['saṃsāra', 'luân hồi', '', '', 'MCU 29×'],
    ['paṭiccasamuppāda', 'duyên khởi', '', '', 'MCU 9×'],
    ['uttarimanussadhamma', 'thượng nhân pháp', '', '', 'SCT an6.77, MCU 7×'],
    ['sīhanāda', 'sư tử hống', '', '', 'SCT dn8, dn25, dn26'],
    ['pāṇātipāta', 'sát sanh', '', '', 'MCU 60×'],
    ['adinnādāna', 'lấy của không cho', '', '', 'SCT sn56.72'],
    ['musāvāda', 'nói láo', '', '', 'SCT sn56.74'],
    ['pharusavācā', 'lời thô ác', '', '', 'SCT sn56.76'],
    ['samphappalāpa', 'lời phù phiếm', '', '', 'SCT sn56.77']
  ];
  const VI_TERM = new Map();                                    // "form" or "form form" -> {nt, pt, name}
  VI_TERMS.forEach(([forms, nt, pt, fl, src]) => {
    const add = (k, v) => { if (!VI_TERM.has(k)) VI_TERM.set(k, v); };
    const e = { nt, pt: pt || nt, name: fl.includes('N'), src };
    const kinh = x => /^(Kinh|Đại kinh|Tiểu kinh)\b/.test(x) ? x : 'Kinh ' + x;
    forms.split(',').forEach(f => {
      f = low(f.trim());
      if (fl.includes('O')) { const t = { nt: kinh(nt), pt: kinh(pt || nt), name: false, src }; add(f + 'sutta', t); add(f + ' sutta', t); return; }
      add(f, e);
      if (fl.includes('S')) { const t = { nt: kinh(nt), pt: kinh(pt || nt), name: false, src }; add(f + 'sutta', t); add(f + ' sutta', t); }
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
  function viPrep(src, vocab, mode) {
    // 1. a bracketed Pāḷi gloss right after a Vietnamese phrase is not read: "Chú giải (Aṭṭhakathā)" -> "Chú giải"
    src = src.replace(/([\p{L}\p{M}]+)(\s*)\(([^()"“”‘’'\d]{1,80})\)/gu, (all, prev, sp, inner) => {
      const ws = inner.match(/[\p{L}\p{M}]+/gu) || [];
      if (!ws.length || !/^[\p{L}\p{M}\s,;\-–]+$/u.test(inner)) return all;
      if (!ws.every(w => judge(w, 'vi', vocab) === 2 || VI_TERM.has(low(w)))) return all;
      if (judge(prev, 'vi', vocab) || VI_FUNC.has(low(prev))) return all;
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
    return s === 'plain' || s === 'finalA' ? s : 'hifihe';
  };
  function toDevanagari(word, style) {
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
      if (l === 'vi') src = viPrep(src, vocab, opts.viTerms || API.viTerms);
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
      const isTerm = k => k >= 0 && k < words.length && (VI_TERM.has(keyAt(k, 1)) || VI_TERM.has(keyAt(k, 2)) || (k > 0 && VI_TERM.has(keyAt(k - 1, 2))));
      for (let k = 0; k < words.length; k++) {
        for (let n = 3; n >= 1; n--) {
          const key = keyAt(k, n), e = key && VI_TERM.get(key);
          if (!e) continue;
          const i = words[k], z = words[k + n - 1], first = segs[i];
          if (e.name && !/^\p{Lu}/u.test(first.t)) continue;
          const before = i > 0 && !segs[i - 1].w ? segs[i - 1].t : '', after = segs[z + 1] && !segs[z + 1].w ? segs[z + 1].t : '';
          if (/[“"‘']\s*$/.test(before) && /^\s*[”"’']/.test(after)) break;
          const L = words[k - 1], R = words[k + n];
          const nextTo = j => j != null && linked(j, j === L ? i : z, SP);
          if (nextTo(L) && VI_WORDTALK.has(low(segs[L].t))) break;
          if ((nextTo(L) && segs[L].p === 2 && !isTerm(k - 1)) || (nextTo(R) && segs[R].p === 2 && !isTerm(k + n))) break;
          let rep = termMode === 'phothong' ? e.pt : e.nt;
          const rw = rep.split(' ');
          if (rw.length > 1 && nextTo(L) && low(segs[L].t) === low(rw[0])) rep = rw.slice(1).join(' ');   // "kinh Brahmajāla"
          if (/^\p{Lu}/u.test(first.t) && /^\p{Ll}/u.test(rep)) rep = rep[0].toUpperCase() + rep.slice(1);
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
