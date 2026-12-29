/* Nissaya Reader, round 6: layers. Aṭṭhakathā Nissaya with its Mūla and Ṭīkā, and the Ṭīkā Nissaya where it is typed.
   Data: window.NISSAYA_TEXTS from build/build_part.py (one file per part).
   One engine for the three versions; cfg.v (1, 2, 3) chooses how the side panel, the Ṭīkā mark and the back button look.
   Elements are found by data-r="role". */
(function () {
  'use strict';
  const TEXTS = window.NISSAYA_TEXTS;
  /* Msg 22 (Jansen, 23 Dec 2026): the interface never says "Ṭīkā" alone. There are two ṭīkās: the Abhinavaṭīkā
     (Ñāṇābhivaṃsa's; texts carry tikaName) and Ācariya Dhammapāla's old ṭīkā, named HERE ONLY (the Python builders take
     the same name from build/names.py; to rename it, change both and rebuild site/i18n with make_ui_js.py).
     Jansen, 23 Dec 2026: Dhammapāla's ṭīkā is called Purāṇaṭīkā (ပုရာဏဋီကာ), never "Mūlaṭīkā". */
  const MULATIKA = 'Purāṇaṭīkā', PURANATIKA = MULATIKA;
  /* Msg 35 (Jansen, 24 Dec 2026): the names and abbreviations readers see, in ONE place for every script of the reader
     (window.NISSAYA_NAMES; the Python builders: build/names.py). Never "DNṬ" alone: the code of the Nikāya + Ṭ + a small
     letter, a = Abhinavaṭīkā, p = Purāṇaṭīkā (DNṬa, DNṬp; MNṬa, MNṬp …). Internal IDs (DNT1.1, dnt1_3.js) stay;
     partCode('DNT1.1') = 'DNṬa 1.1'. "Hifihe" is an internal shortcut: readers see HINDI_HELD. */
  const NAMES = window.NISSAYA_NAMES = (function () {
    const ABHINAVA = 'Abhinavaṭīkā', LETTER = { abh: 'a', pur: 'p', a: 'a', p: 'p', [ABHINAVA]: 'a', [MULATIKA]: 'p' };
    const tikaAbbr = (nk, tika) => nk + 'Ṭ' + (LETTER[tika] || 'p');
    const dnTika = n => (+n <= 13 ? ABHINAVA : MULATIKA);         // DN 0-13: the Abhinavaṭīkā; DN 14-34: the Purāṇaṭīkā
    const tikaOfPart = id => { const X = (window.NISSAYA_TEXTS || {})[id], A = X && X.att && window.NISSAYA_TEXTS[X.att]; return (A && A.tikaName) || null; };
    function partCode(id, tika) {                                 // 'DN1.1' -> 'DN 1.1'; 'DNT1.1' -> 'DNṬa 1.1'; 'DNT16.26' -> 'DNṬp 16.26'
      const m = /^([A-Z]{2})(T?)(\d+(?:\.\d+)*)$/.exec(id || ''); if (!m) return id;
      if (!m[2]) return m[1] + ' ' + m[3];
      return tikaAbbr(m[1], tika || tikaOfPart(id) || (m[1] === 'DN' ? dnTika(m[3].split('.')[0]) : MULATIKA)) + ' ' + m[3];
    }
    return { ABHINAVA, PURANATIKA: MULATIKA, NIKAYAS: ['DN', 'MN', 'SN', 'AN', 'KN'], tikaAbbr, dnTika, partCode, HINDI_HELD: 'Hindi, final a held' };
  })();
  const HELP_ABBR = ': DNṬa = Dīgha Nikāya Abhinavaṭīkā (by Ñāṇābhivaṃsa); DNṬp = Dīgha Nikāya Purāṇaṭīkā (by Ācariya Dhammapāla). '
    + 'Every Nikāya follows the same pattern: its code, then Ṭ and a small letter, a for the Abhinavaṭīkā and p for the Purāṇaṭīkā '
    + '(MNṬa, MNṬp, SNṬa, SNṬp, ANṬa, ANṬp). A code without Ṭ (DN, MN, SN, AN, KN) is the Nikāya with its Aṭṭhakathā.';   // Msg 35: help, every language (build/i18n/add_msg35_names.py)
  const $ = (r, root = document) => root.querySelector('[data-r="' + r + '"]');
  const $$ = (r, root = document) => Array.from(root.querySelectorAll('[data-r="' + r + '"]'));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ital = s => s.replace(/\*([^*]+)\*/g, '<i>$1</i>');           // *word* in the English = a Pali word, in italics
  const emph = s => ital(esc(s));
  const fold = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/ṃ|ṁ/g, 'm').replace(/[ṅñṇ]/g, 'n').replace(/ṭ/g, 't').replace(/ḍ/g, 'd').replace(/ḷ/g, 'l');
  /* Burmese first (the book's own), then the AI languages alphabetically by English name; flags as images (Windows
     shows flag emoji as two letters). [code, English name, own name, flag file] */
  const LANGS = [['mm', 'Burmese', 'မြန်မာ', 'mm'], ['bn', 'Bengali', 'বাংলা', 'bd'], ['cs', 'Czech', 'Čeština', 'cz'], ['en', 'English', 'English', 'us'],
    ['fr', 'French', 'Français', 'fr'], ['de', 'German', 'Deutsch', 'de'], ['hi', 'Hindi', 'हिन्दी', 'in'], ['hu', 'Hungarian', 'Magyar', 'hu'],
    ['it', 'Italian', 'Italiano', 'it'], ['ja', 'Japanese', '日本語', 'jp'], ['km', 'Khmer', 'ខ្មែរ', 'kh'], ['mr', 'Marathi', 'मराठी', 'in'],
    ['ru', 'Russian', 'Русский', 'ru'], ['si', 'Sinhala', 'සිංහල', 'lk'], ['ta', 'Tamil', 'தமிழ்', 'in'], ['th', 'Thai', 'ไทย', 'th'], ['vi', 'Vietnamese', 'Tiếng Việt', 'vn']];
  const LG = Object.fromEntries(LANGS.map(l => [l[0], l]));
  const langName = c => c === 'none' ? 'No translation' : (LG[c] ? LG[c][1] : c);
  const flag = c => LG[c] ? '<img class="flag" src="flags/' + LG[c][3] + '.svg" alt="">' : '<span class="flag none">–</span>';
  const LETTER = c => c === 'mm' ? 'B' : c === 'none' ? '–' : c.toUpperCase();
  const PS = (ro, code) => window.PaliScript ? window.PaliScript.convert(ro, code) : ro;
  const narrow = () => window.innerWidth < 900;
  /* Msg 22 (Jansen): on a first visit (nothing saved) the interface and the translation follow the device's languages
     (navigator.languages): the first one the reader has, Burmese "my" = the reader's "mm"; otherwise English.
     A saved choice always wins. The page's first script does the same for the interface (window.NISSAYA_UI_LANG). */
  function deviceLang() {
    const n = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || 'en'];
    for (const x of n) { let c = String(x || '').toLowerCase().split(/[-_]/)[0]; if (c === 'my') c = 'mm'; if (LG[c]) return c; }
    return 'en';
  }
  function scrollInto(el, box, smooth) {
    if (!el) return;
    let p = box || el.parentElement;
    while (!box && p && p !== document.body && !(/(auto|scroll)/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight)) p = p.parentElement;
    if (!p || p === document.body) return;
    const r = el.getBoundingClientRect(), pr = p.getBoundingClientRect();
    p.scrollTo({ top: p.scrollTop + (r.top - pr.top) - p.clientHeight / 3, behavior: smooth ? 'smooth' : 'auto' });
  }

  /* ---------------- the texts in this preview ---------------- */
  /* Contents panel (Jansen, 22 Dec 2026, Msg 20): the tiles design agreed in round 4 (Piṭaka, then a tile per book,
     then its vaggas as folding lists); under each section the flags of the languages it can be read in; "Search by
     Language" right below Texts | Dictionary shows only the sections that exist in that language. A section's label
     says itself whether it is the Aṭṭhakathā or the Ṭīkā Nissaya. */
  const SHELF = [
    { name: 'Sutta Piṭaka', short: 'Sutta', books: [
      { name: 'Dīgha Nikāya', short: 'DN', vaggas: [
        { name: 'Sīlakkhandhavagga', sub: 'DN 1–13', suttas: [
          { n: 0, name: 'Introduction', my: 'နိဒါန်း', parts: [
            { id: 'DN0.1', label: 'Aṭṭhakathā section 1 · Ganthārambhakathā' },
            { id: 'DNT0.0', label: 'Abhinavaṭīkā section 0 · Ganthārambhakathā (the opening verses)' },   // Msg 41 (build agent)
            { id: 'DNT0.1', label: 'Abhinavaṭīkā section 1 · Ganthārambhakathāvaṇṇanā' },
            { id: 'DN0.2', label: 'Aṭṭhakathā section 2 · Nidānakathā and the First Great Council' },
            { id: 'DNT0.2', label: 'Abhinavaṭīkā section 2 · Nidānakathāvaṇṇanā' },
            { id: 'DNT0.3', label: 'Abhinavaṭīkā section 3 · Paṭhamamahāsaṅgītikathāvaṇṇanā (the First Great Council)' }] },
          { n: 1, name: 'Brahmajāla Sutta', my: 'ဗြဟ္မဇာလသုတ်', parts: [
            { id: 'DN1.1', label: 'Aṭṭhakathā part 1 · Paribbājakakathāvaṇṇanā (the inner introduction)' },
            { id: 'DNT1.1', label: 'Abhinavaṭīkā part 1 · Paribbājakakathāvaṇṇanā (the inner introduction)' },
            { id: 'DN1.2', label: 'Aṭṭhakathā part 2 · Paribbājakakathāvaṇṇanā (the marks of the unshaken one)' },
            { id: 'DNT1.2', label: 'Abhinavaṭīkā part 2 · Paribbājakakathāvaṇṇanā (the marks of the unshaken one)' },
            { id: 'DN1.3', label: 'Aṭṭhakathā part 3 · Cūḷasīlavaṇṇanā (the short section on virtue)' },
            { id: 'DNT1.3', label: 'Abhinavaṭīkā part 3 · Cūḷasīlavaṇṇanā (the short section on virtue)' },
            { id: 'DN1.4', label: 'Aṭṭhakathā part 4 · Majjhimasīlavaṇṇanā (the middle section on virtue)' },
            { id: 'DNT1.4', label: 'Abhinavaṭīkā part 4 · Majjhimasīlavaṇṇanā (the middle section on virtue)' }] }] },   // Msg 41: DNT1.4
        { name: 'Mahāvagga', sub: 'DN 14–23', suttas: [
          { n: 16, name: 'Mahāparinibbāna Sutta', my: 'မဟာပရိနိဗ္ဗာနသုတ်', parts: [
            { id: 'DN16.25', label: 'Aṭṭhakathā part 25 · Catusaṃvejanīyaṭṭhāna' },
            { id: 'DNT16.26', label: MULATIKA + ' part 26 · Catusaṃvejanīyaṭṭhāna' }] }] },
        { name: 'Pāthikavagga', sub: 'DN 24–34', suttas: [
          { n: 31, name: 'Siṅgāla Sutta', my: 'သိင်္ဂါလသုတ်', parts: [
            { id: 'DN31.2', label: 'Aṭṭhakathā part 2 · Chadisā (the six directions)' }] }] }] }] }];

  /* ---------------- tips and help ---------------- */
  const TIPS = [
    ['Click any word', 'for its meanings, its other versions (*) and the suggestions of the digital assistant. The notes of the book stand under each paragraph; a circled number in the text points to them.'],
    // Msg 50 (Jansen, 29 Dec 2026): one "Side panel" button, the dropdowns of the layers, the corner marks
    ['Side panel', 'opens from the button in the top row (on a phone, in View) and closes with its ×. Each of its two panes has a dropdown to choose its layer: Mūla Nissaya, Aṭṭhakathā Nissaya, Abhinavaṭīkā Nissaya or Purāṇaṭīkā.'],
    ['Pink-orange words', 'are quoted from the Mūla. They are marked in the text and in the Mūla panel; click one to find the other.'],
    ['Corner marks', 'link the layers. A right corner: the word is explained in a lower layer (top: the next one, bottom: two layers down). A left corner: the word explains a higher layer (bottom: the next one, top: two layers up). Click a mark for the Staircase View.'],
    ['Translation after', 'each word, sentence, paragraph or page: choose in the top row. With Para it applies only to your active paragraph; with Page, everywhere.'],
    ['Pāḷi', 'can be shown in 14 scripts, or hidden. The two flags: Text = the translation (Burmese, 16 other languages, or none); Web = the buttons and menus. Set changes the colors, the voice, the Burmese font and more.'],
    ['[Square brackets]', 'surround meanings that the book does not give and that the digital assistant added. Other suggestions of the digital assistant are only in the word’s popup.'],
    ['Pages', 'turn with ▲ ▼ on the right (at the bottom on a phone) or with the arrow keys. The small line above a paragraph names the Mūla words it is explaining.'],
    ['Found a mistake?', 'Click the word, then “Report a problem”. Or use Feedback in the top row. No login is needed.'],
    ['Dictionary', 'in the left panel searches every Pāḷi word with its meanings and shows where it is used.']];

  /* Help: every point folds out (the small black triangle) and shows a 2-4 second animation of how it is done.
     Opening one point closes the one that was open. Animations: help/<id>.gif, made by build/make_help_gifs.js;
     in the phone layout help/phone/<id>.gif (make_help_gifs.js --phone). */
  function helpItems(v) {
    const mark = { 1: 'a lavender bar under the word', 2: 'a teal corner on the word', 3: 'a plum dotted underline with a small “ṭī”' }[v];
    return [
      ['Reading', [
        ['text', 'Choose a text', 'in the left panel. On a phone, tap Search, the first button in the bar at the top. Every book and chapter starts folded: click its black triangle to open it.'],
        ['pali', 'Pāḷi', ': tick to show the Pāḷi, untick to read only the translation. The menu next to it writes the Pāḷi in 14 scripts, from Bengali to Tibetan.'],
        ['lang', 'Text | Web', ': two flags in the top row, after the view settings (on a phone, in the bar at the top, after View). Text is the language of the translation: Burmese is the book’s own; the 16 other languages are translations from the digital assistant. Web is the language of the buttons, menus and help. A click on a flag opens only its own list. In the Text list, a colored speaker means that this device can read the language aloud; a grey one means that it has no voice for it.'],
        ['order', 'P | B', 'puts the Pāḷi first; one click puts the translation first.'],
        ['place', 'Translation after', 'each word, sentence, paragraph or page.'],
        ['scope', 'Page ⇄ Para', ': Page is the default: your translation length (word, sentence, paragraph or page) applies everywhere. If you select Para, it applies only to your active paragraph, until you change back to Page.'],   // Msg 37 (Jansen): Page first and the default
        ['pages', 'Turning pages', ': ▲ ▼ on the right, the arrow keys, or the slider. On a phone, swipe left for the next page and right for the previous one.'],
        ['read', 'Read aloud', ': at the top of every page (on a phone or tablet, in the bar under the page title). It reads the translation in your text language aloud with your device’s own voice, sentence by sentence, and highlights the sentence it is reading; the Pāḷi lines are not read, and Pāḷi words inside the translation are spoken as Pāḷi. Pause, then Resume, goes on from the same sentence; ■ stops. Tick “notes” to hear the notes as well. The switch: “page” reads this page; slide it to “all” and the reader turns the pages by itself and reads on into the next parts, to the end of the book. Turning a page yourself stops the reading. If your device has no voice for your language, the buttons are grey; another browser or device may have one. Set chooses the voice and the speed.'],
        // Msg 37 (Jansen, 25 Dec 2026): the dropdown Notes | Pāḷi beside the speaker
        ['', 'Notes | Pāḷi', ': the menu next to the speaker. “Notes” reads the translation; tick the box beside it to hear the notes as well. “Pāḷi” reads the Pāḷi text itself, sentence by sentence, with the voice that reads the Pāḷi words, at the “Speed of Pāḷi words” chosen in Set. While it reads, the screen stays on (Set can turn this off).']]],
      ['Words and notes', [
        ['word', 'Click any word', 'for its meaning in your language. An asterisk (*) after a word means the book gives another meaning or another reading of it: one * for each, listed when you click the word. Double-click it (double-tap on a phone) to open its sidebar straight away.'],
        ['notes', 'Notes', ': all notes of the book stand right below their paragraph, numbered. A circled number in the text shows which word a note belongs to.'],
        ['brackets', '[Square brackets]', 'mark what the digital assistant added where the book gives nothing.']]],
      v === 2 ? ['Side panel and layers', [                         // Msg 50 (Jansen, 29 Dec 2026)
        ['', 'Side panel', ': the button in the top row (on a phone, in View) opens and closes it; the × at its top right closes it too. It has two panes, one above the other, and each pane has a dropdown to choose its layer. It uses the same languages as the main text.'],
        ['', 'Main text layer', ': the dropdown at the top of the page chooses what you read in the main window: Mūla Nissaya, Aṭṭhakathā Nissaya or Abhinavaṭīkā Nissaya. The new layer opens at the same place.'],
        ['', 'Corner marks', ': a small triangle in a corner of a word shows that another layer is linked to it, in that layer’s colour (blue: Aṭṭhakathā, teal: Abhinavaṭīkā or Purāṇaṭīkā, pink-orange: Mūla). Right corners: the word is explained lower down (top right: the next layer, bottom right: two layers down). Left corners: the word explains a word higher up (bottom left: the next layer, top left: two layers up). Click a mark for the Staircase View.'],
        ['mula', 'Pink-orange words', 'are quoted from the Mūla. Click one on either side to find the other.'],
        ['tika', 'The Abhinavaṭīkā mark', 'is ' + mark + '. Click the word, then choose: “Abhinavaṭīkā Nissaya Sidebar” opens the explanation beside your text while your text stays where it is (on a phone it rises from below and is called “Abhinavaṭīkā Nissaya Panel”); “Abhinavaṭīkā Nissaya Screen →” puts the Abhinavaṭīkā Nissaya in the main screen, and the Back button brings you back. A double-click (double-tap) on the word opens the sidebar straight away.'],
        ['back', 'Going back', ': the round “← Back to …” button returns you to the page and the word you came from; → goes forward again; ✕ clears the history.']]] :
      ['Mūla and Abhinavaṭīkā', [
        ['panel', 'Mūla and Abhinavaṭīkā', 'open from the two buttons in the top row, beside the text on a computer and from below on a phone. They use the same languages as the main text.'],
        ['mula', 'Pink-orange words', 'are quoted from the Mūla. Click one on either side to find the other.'],
        ['tika', 'The Abhinavaṭīkā mark', 'is ' + mark + '. Click the word, then choose: “Abhinavaṭīkā Nissaya Sidebar” opens the explanation beside your text while your text stays where it is (on a phone it rises from below and is called “Abhinavaṭīkā Nissaya Panel”); “Abhinavaṭīkā Nissaya Screen →” puts the Abhinavaṭīkā Nissaya in the main screen, and the Back button brings you back. A double-click (double-tap) on the word opens the sidebar straight away.'],
        ['swap', '⇄ Swap with the main text', 'puts the Abhinavaṭīkā Nissaya in the main window and the Aṭṭhakathā Nissaya beside it.'],
        ['back', 'Going back', ': the round “← Back to …” button returns you to the page and the word you came from; → goes forward again; ✕ clears the history.']]],
      ['More', [
        ['dict', 'Dictionary', 'in the left panel finds every Pāḷi word with its meanings and where it is used.'],
        // Msg 35 (24 Dec 2026): the dictionary's Language · Target · More, the book choice, the counts and the roots; every language (build/i18n/add_msg35_help.py)
        ['', 'Language · Target · More', ': three menus above the dictionary’s search box. Language is the language you search in (Pā = Pāḷi). Target: “All” searches every text; “Select…” opens a panel to choose books. More: “None”, “Wildcards” or “Regex”.'],
        ['', 'Choosing books', ': find books with Search, Lists or Tree and press “Add to list”: they go to “Resources”. Click books to highlight them and move them to “Selected” with → (↓ on a phone); the dictionary then searches only these. Press Done. The × beside the number of chosen books goes back to “All”.'],
        ['', 'Grey books', ': books not in the reader yet; touching one shows a short note. The tick box “Also list books not in the reader yet (grey)” shows or hides them in Search, Lists and Tree.'],
        ['', 'Wildcards · Regex', ': with “Wildcards”, * stands for any letters and ? for one letter (dhamm*, bhikkh?). “Regex” is a regular expression (JavaScript), e.g. ^dhamm(a|ā)$. Marks are optional (ā = a). Both work in the dictionary and in the book search.'],
        ['', 'Counts like 1/59', ': beside each result. 1/59 means: 1 place in the books chosen in “Target”, 59 places in all texts. With “All” only the total is shown.'],
        ['', 'Roots', ': the forms of one root stand together under the root, e.g. √dhar. The roots come from the Digital Pāḷi Dictionary by Bodhirasa Bhikkhu (licence CC BY-NC-SA 4.0).'],
        ['about', 'About the project', ': the links at the bottom of the left panel open About Project, Updates and news, Donors and Donations, and Credits here, in the main window.'],
        ['setlc', 'Set', 'opens the settings: five color themes; the read-aloud voice and its speed; the Burmese font and the line spacing; the study marks (Mūla color, Abhinavaṭīkā mark, note numbers, AI marks), each on or off, or all off for a clean reading view; and start and reset (open where you stopped, show the welcome again, reset all settings). On a phone it is under Search.'],
        // Msg 35 (Jansen, 24 Dec 2026): what DNṬa and DNṬp stand for; a point without a film (no data-gif)
        ['', 'Abbreviations', HELP_ABBR],
        ['feedback', 'Feedback', 'sends us a message, no login needed. To report a mistake, click the word first and choose “Report a problem”.']]]];
  }
  function helpHtml(v) {
    return '<h2>Help</h2><p class="lead">A nissaya gives every Pāḷi word with its Burmese meaning. Click a point to see how it is done.</p>' +
      helpItems(v).map(g => '<h3>' + g[0] + '</h3>' + g[1].map(x => '<details class="hp" name="help"' + (x[0] ? ' data-gif="' + x[0] + '"' : '') + '><summary><b>' + x[1] + '</b>' + (x[2][0] === ':' ? '' : ' ') + x[2] + '</summary><div class="hp-gif"></div></details>').join('')).join('');
  }

  function init(cfg) {
    const V = cfg.v || 1;
    const KEY = 'nissaya-r7-' + V;
    const DEF = { mode: 'reader', text: 'DN0.1', sub: 'about', page: 0, showPali: true, lang: 'mm', script: 'my', order: 'PT', place: 'word', scope: 'page',
      paraSet: {}, sel: null, dictQ: '', fs: 18, panel: null, hist: [], fwd: [],
      // Msg 26 (Jansen: "add them all"): the settings of the Set dialog; the defaults are the reader as it was
      rate: 1, voices: {}, myFont: '', lh: 'normal', marks: { ml: true, tl: true, fn: true, ai: true }, resume: true,
      viTerms: 'namtong', hiVoice: '', paliBy: {}, paliRate: 1, trim: true,
      wake: true, enIN: false };   // Msg 37: wake = keep the screen on while reading aloud; enIN = one Indian English voice for the whole English text   // Msg 32: hiVoice = the Hindi voice for the Pāḷi words ('' = Madhur, then Swara, then the best). Msg 26b: Vietnamese reading of Pāḷi names and terms: 'namtong' | 'phothong' | 'off' (Jansen decides the default)
    let S;
    try { S = Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = Object.assign({}, DEF); }
    /* Msg 37 (Jansen, 25 Dec 2026): "Apply to" is Page ⇄ Para and Page is the default. A choice stored before (scopeV missing)
       is reset to Page once, with its per-paragraph settings; after that the reader's own choice is remembered. */
    if (S.scopeV !== 2) { S.scope = 'page'; S.paraSet = {}; S.scopeV = 2; }
    if (!localStorage.getItem(KEY)) { S.lang = S.want = deviceLang(); S.langSrc = 'device'; }   // first visit: the device's language (Msg 22); the welcome popup says so (Msg 23)
    S.marks = Object.assign({ ml: true, tl: true, fn: true, ai: true }, S.marks || {}); S.voices = Object.assign({}, S.voices || {});
    /* Msg 33 (Jansen's second listening review, 24 Dec 2026): paliBy = who reads the Pāḷi words, per text language, where Set
       offers the choice (PaliSpeech.PALI_CHOICE: fr, cs, ru, vi, ja): 'hifihe' | 'own'; paliRate = the speed of the Pāḷi words
       (Hifihe) times the reading speed; trim = shorter pauses between the voices (build/review/msg31/speech_fixes.md, Msg 33) */
    S.paliBy = Object.assign({}, S.paliBy || {});
    S.shelfOpen = undefined;                                         // Msg 26: the shelf remembers its open fold-outs only during one visit
    // Msg 26 (Set, "Open where I stopped" off): every visit starts at the beginning of the first text
    if (S.resume === false && localStorage.getItem(KEY)) Object.assign(S, { mode: 'reader', text: DEF.text, page: 0, sel: null, paraSet: {}, panel: null, hist: [], fwd: [] });
    /* Msg 47: the Mūla Nissaya parts stand in the contents first in their sutta: "Mūla Nissaya part 1 · ¶ 1–4" */
    Object.values(TEXTS).filter(X => X.layer === 'M').sort((a, b) => a.id < b.id ? -1 : 1).forEach((X, k, all) => {
      const su = SHELF[0].books[0].vaggas[0].suttas.find(x => x.n === +X.id.replace(/^DNM(\d+).*/, '$1')); if (!su || su.parts.some(p => p.id === X.id)) return;
      const ns = X.paragraphs.map(p => p.num); su.parts.splice(su.parts.filter(p => /^Mūla Nissaya/.test(p.label)).length, 0, { id: X.id, label: 'Mūla Nissaya part ' + (k + 1) + ' · ¶ ' + (ns.length > 1 ? ns[0] + '–' + ns[ns.length - 1] : ns[0]) });
    });
    if (!TEXTS[S.text]) S.text = DEF.text;
    if (narrow()) S.panel = null;
    const save = () => localStorage.setItem(KEY, JSON.stringify(S));
    let T = TEXTS[S.text];
    if (S.page >= T.pages.length) S.page = 0;
    let flash = { words: [], mula: [], tika: [], nis: [] };

    /* ---------------- layers ---------------- */
    const A = () => T.layer === 'A' ? T : TEXTS[T.att];            // the Aṭṭhakathā part that holds Mūla, Ṭīkā and links
    const links = () => A().links || [];
    /* Msg 23: an Aṭṭhakathā part may be explained by several Ṭīkā Nissaya sections (A().tikNs: DN0.2 -> DNT0.2, DNT0.3).
       Each link names its section (l.tn) and gives the words in that section's own numbers (l.tw). The section shown is
       the open text itself, else the one opened last from a link (tnSel), else the one that explains the page being read. */
    let tnSel = null;
    const TN = () => {                                               // the Ṭīkā Nissaya, where typed
      const a = A(); if (!a || !a.tikN) return null;
      if (T.layer === 'T') return T;                                 // Msg 41: the open text itself first (DNT0.0 is not DN0.1's tikN)
      if (!a.tikNs) return TEXTS[a.tikN] || null;
      if (T.layer === 'M') return TEXTS[tnSel && a.tikNs.some(k => k.id === tnSel) ? tnSel : a.tikNs[0].id] || null;   // Msg 47: the book's pages are not the Aṭṭhakathā's
      if (tnSel && TEXTS[tnSel] && a.tikNs.some(k => k.id === tnSel)) return TEXTS[tnSel];
      const p = T.pages[S.page]; let id = a.tikNs[0].id;
      a.tikNs.forEach(k => { if (p >= k.fromPage && TEXTS[k.id]) id = k.id; });
      return TEXTS[id] || null;
    };
    const useTN = l => { if (l && l.tn) tnSel = l.tn; };          // a link chooses its own Ṭīkā Nissaya section
    const ownTN = (l, id) => !l.tn || l.tn === id;                  // a Ṭīkā link that belongs to the Ṭīkā Nissaya text id
    /* Msg 21 (Jansen): the Ṭīkā Nissaya of the Sīlakkhandhavagga explains the Abhinavaṭīkā (Ñāṇābhivaṃsa): every mention
       in the interface says "Abhinavaṭīkā" there (A().tikaName, set by the build); "Ṭīkā" is Ācariya Dhammapāla's Ṭīkā
       (DNTD, A().dtd: Pali with English, no nissaya yet), opened from the word popup like the Mūla. */
    const TK = () => (A() && A().tikaName) || MULATIKA;          // outside the Sīlakkhandhavagga: Dhammapāla's
    const DTD = () => (T.layer === 'A' && A().dtd) ? A().dtd : null;
    /* Msg 47 (D15, Jansen 29 Dec 2026): the Mūla Nissaya (Janakābhivaṃsa) is a layer of its own (layer "M", build/make_mula_nissaya.py,
       data/mn_dn1.js): one text per Aṭṭhakathā part (att), one word box per unit of the book (a Pāḷi phrase with its Burmese
       explanation). w.mula = the keys of the Mūla words of that part (A().mula) the unit covers; the Aṭṭhakathā links to those
       words (t = "m") make the unit "explained in the Aṭṭhakathā" (a blue corner) and open the Staircase View. */
    const MNC = {};
    const MN = () => { const a = A(); if (!a) return null; if (!(a.id in MNC)) MNC[a.id] = Object.values(TEXTS).find(X => X.layer === 'M' && X.att === a.id) || null; return MNC[a.id]; };
    const KL = new WeakMap();                                        // per Aṭṭhakathā part: Mūla key -> its "m" links
    const keyLinks = () => { const a = A(); if (!KL.has(a)) { const m = {}; (a.links || []).forEach(l => { if (l.t === 'm') l.b.forEach(k => (m[k] = m[k] || []).push(l)); }); KL.set(a, m); } return KL.get(a); };
    const mLinksOfKeys = keys => { const m = keyLinks(), out = []; (keys || []).forEach(k => (m[k] || []).forEach(l => { if (!out.includes(l)) out.push(l); })); return out.sort((x, y) => x.a[0] - y.a[0]); };
    const mnCovered = () => { const M = MN(); return new Set(M ? M.paragraphs.map(p => p.num) : []); };
    function wordLinks(w) {                                          // the links that start (or end) at this word of the open text
      if (T.layer === 'M') return mLinksOfKeys(mnKeys(T, w));
      if (T.layer === 'A') return links().filter(l => l.a.includes(w.i));
      return links().filter(l => l.t === 't' && ownTN(l, T.id) && (l.tw || []).includes(w.i));
    }
    let LM = null;                                                   // per open text: word i -> {m: link, t: link}
    function linkMap() {
      LM = {};
      if (T.layer === 'M') { T.words.forEach(w => { const ls = mLinksOfKeys(mnKeys(T, w)); if (ls.length) LM[w.i] = { x: ls[0], xs: ls }; }); return; }   // Msg 47
      links().forEach(l => {
        const ws = T.layer === 'A' ? l.a : (l.t === 't' && ownTN(l, T.id) ? (l.tw || []) : []);
        ws.forEach(i => { LM[i] = LM[i] || {}; if (!LM[i][l.t]) LM[i][l.t] = l; });
      });
      if (DTD()) DTD().links.forEach(l => l.a.forEach(i => { LM[i] = LM[i] || {}; if (!LM[i].d) LM[i].d = l; }));   // Dhammapāla's Ṭīkā
      (T.unfound || []).forEach(u => u.w.forEach(i => { LM[i] = LM[i] || {}; if (!LM[i].u) LM[i].u = u; }));      // Msg 22
    }
    /* Msg 22 (Jansen, 23 Dec 2026): links between the layers run in text order; a word that clearly explains a word of
       another layer whose exact place could not be found is marked like a link (build_part.unfound, hand form @unfound),
       and its popup says so. here = the layer of the marked word, u.to = the other layer; one word or a passage. */
    const layerOf = k => k === 'a' ? 'Aṭṭhakathā' : k === 'm' ? 'Mūla' : k === 'd' ? MULATIKA : TK();
    function unfoundText(u, here) {
      const unit = (u.w || u.b || []).length > 1 ? 'passage' : 'word', other = layerOf(u.to);
      if (here === 'Aṭṭhakathā' && other === 'Mūla') return 'This ' + unit + ' of the Aṭṭhakathā seems to explain a ' + unit + ' of the Mūla, but the exact place could not be found.';
      if (here === 'Aṭṭhakathā') return 'This ' + unit + ' of the Aṭṭhakathā seems to be explained in the ' + other + ', but the exact place could not be found.';
      return 'This ' + unit + ' of the ' + here + ' seems to explain a ' + unit + ' of the Aṭṭhakathā, but the exact place could not be found.';
    }
    const ufCls = (u, X) => !u ? '' : ' uf' + (u.to === 'm' ? ' ml' : ' tl');
    function showUnfoundCard(text, anchor) {
      const pop = $('popup'); if (!pop) return;
      pop.innerHTML = '<button class="x" aria-label="Close">×</button><div class="pop-btns" style="margin-top:22px"><div class="unfound">' + esc(text) + '</div></div>';
      pop.classList.add('show');
      const r = anchor.getBoundingClientRect(), pw = Math.min(360, window.innerWidth - 24); pop.style.width = pw + 'px';
      pop.style.left = Math.min(window.innerWidth - pw - 12, Math.max(12, r.left)) + 'px';
      const hgt = pop.offsetHeight; let y = r.bottom + 8; if (y + hgt > window.innerHeight - 8) y = Math.max(8, r.top - hgt - 8); pop.style.top = y + 'px';
      pop.querySelector('.x').onclick = hidePopup;
    }
    const layerWords = name => { const out = {}; A()[name].paras.forEach(p => p.ss.forEach(s => s.ro.forEach((x, j) => out[s.k + j] = { ro: x, my: s.my[j] || x, s: s.s }))); return out; };

    /* ---------------- Msg 50 (Jansen, 29 Dec 2026): corner marks of the explanation links ----------------
       Every word with an explanation link carries one small mark per linked layer, in a corner of its button.
       Right corners point DOWN to the layers that explain the word (top = the next layer down, bottom = two layers down);
       left corners point UP to the layers the word explains (bottom = the next layer up, top = two layers up):
         Mūla (Mūla Nissaya unit or Mūla Pāḷi word): tr = explained in the Aṭṭhakathā, br = explained in the Ṭīkā;
         Aṭṭhakathā word: tr = explained in the Ṭīkā, bl = explains a Mūla word;
         Ṭīkā word (nissaya or Pāḷi): bl = explains an Aṭṭhakathā word, tl = that Aṭṭhakathā word quotes a Mūla word, so the
         Ṭīkā explains the Mūla word too.
       Only the real links of the Aṭṭhakathā part make a mark (A().links: t "m" = Aṭṭhakathā words a -> Mūla keys b; t "t" =
       Aṭṭhakathā words a -> Ṭīkā keys b and Ṭīkā Nissaya words tw; build/links.py, build/explains.py). "Explained in the Ṭīkā"
       for a Mūla word = a Ṭīkā link on the Aṭṭhakathā words that quote it (the Staircase View shows the same chain). The mark's
       colour is the other layer's colour. A click on a mark opens the Staircase View (cmOpen). Cause of the old fault (Msg 50): the
       sidebar marked Mūla Nissaya units by the Aṭṭhakathā's word numbers (nissayaBody mapM), so the heading "(Abbhantaranidāna)",
       unit 1, carried the Mūla colour of Aṭṭhakathā word 1 and had no link to open. */
    const XI = new WeakMap();
    function xIndex(a) {                                             // per Aṭṭhakathā part: who links to what
      if (!a) return null; if (XI.has(a)) return XI.get(a);
      const r = { m: {}, t: {}, mk: {}, tk: {}, tw: {}, d: {} }, add = (o, k, l) => { const x = o[k] || (o[k] = []); if (!x.includes(l)) x.push(l); };
      (a.links || []).forEach(l => {
        if (l.t === 'm') { l.a.forEach(i => add(r.m, i, l)); (l.b || []).forEach(k => add(r.mk, k, l)); }
        else if (l.t === 't') { l.a.forEach(i => add(r.t, i, l)); (l.b || []).forEach(k => add(r.tk, k, l)); (l.tw || []).forEach(i => add(r.tw, (l.tn || '*') + ':' + i, l)); }
      });
      if (a.dtd) (a.dtd.links || []).forEach(l => (l.b || []).forEach(k => add(r.d, k, l)));
      XI.set(a, r); return r;
    }
    const uniqL = ls => ls.filter((l, j) => ls.indexOf(l) === j);
    const partOf = X => !X ? null : X.layer === 'A' ? X : TEXTS[X.att] || null;
    const mOfA = (a, ws) => { const ix = xIndex(a); return uniqL(ws.flatMap(i => ix.m[i] || [])); };          // Mūla links of Aṭṭhakathā words
    const tOfA = (a, ws) => { const ix = xIndex(a); return uniqL(ws.flatMap(i => ix.t[i] || [])); };          // Ṭīkā links of Aṭṭhakathā words
    const tOfM = (a, ml) => tOfA(a, uniqL(ml.flatMap(l => l.a)).filter((i, j, s) => s.indexOf(i) === j));
    const mOfT = (a, tl) => mOfA(a, tl.flatMap(l => l.a));
    /* the Mūla keys of a Mūla Nissaya word: w.mula (the first build, one unit per book unit), or the word's own links (X.links:
       t "m", a = its word numbers, b = Mūla keys; build/mula_nissaya/WORDS_REBUILD.md) */
    function mnKeys(X, w) {
      if (!w) return [];
      if (Array.isArray(w.mula)) return w.mula;
      if (!X._mk) { X._mk = {}; (X.links || []).forEach(l => { if (l.t === 'm' || !l.t) (l.a || []).forEach(i => { const o = X._mk[i] || (X._mk[i] = []); (l.b || []).forEach(k => { if (!o.includes(k)) o.push(k); }); }); }); }
      return X._mk[w.i] || [];
    }
    function mlOfKeys(a, keys) { const ix = xIndex(a); return uniqL((keys || []).flatMap(k => ix.mk[k] || [])).sort((x, y) => x.a[0] - y.a[0]); }
    /* Msg 50: a Mūla Nissaya word that the Aṭṭhakathā Nissaya explains in a footnote, not by a quoted lemma: the heading
       (Abbhantaranidāna) = X.links {t: "a", w: [1], a: [17], tn: "DN1.1", fn: "17"} (build/mula_nissaya/WORDS_REBUILD.md) */
    const mnFnLinks = (X, w) => (X.links || []).filter(l => l.t === 'a' && l.fn != null && (l.w || []).includes(w.i) && TEXTS[l.tn] && (TEXTS[l.tn].footnotes || []).some(f => f.k === String(l.fn)));
    // the corners of one word of a nissaya text X (layer M, A or T): { tr, br, tl, bl } -> links
    function cornersOf(X, w) {
      const a = partOf(X); if (!a || !w || w.drop) return {};
      const ix = xIndex(a), c = {};
      if (X.layer === 'M') { const ml = mlOfKeys(a, mnKeys(X, w)); if (ml.length) { c.tr = ml; const tl = tOfM(a, ml); if (tl.length) c.br = tl; }
        else { const fl = mnFnLinks(X, w); if (fl.length) c.tr = fl; } }
      else if (X.layer === 'A') { if (ix.m[w.i]) c.bl = ix.m[w.i]; if (ix.t[w.i]) c.tr = ix.t[w.i]; }
      else if (X.layer === 'T') {
        const ls = uniqL((ix.tw[X.id + ':' + w.i] || []).concat(ix.tw['*:' + w.i] || []));
        if (ls.length) { c.bl = ls; const ms = mOfT(a, ls); if (ms.length) c.tl = ms; }
      }
      return c;
    }
    // the corners of one word of a Pāḷi layer of the part a (name: mula, tika, dtd), by its key
    function cornersOfKey(a, name, k) {
      const ix = xIndex(a), c = {}; if (!ix) return c;
      if (name === 'mula') { const ml = ix.mk[k] || []; if (ml.length) { c.tr = ml; const tl = tOfM(a, ml); if (tl.length) c.br = tl; } }
      else { const ls = (name === 'dtd' ? ix.d : ix.tk)[k] || []; if (ls.length) { c.bl = ls; const ms = mOfT(a, ls); if (ms.length) c.tl = ms; } }
      return c;
    }
    const CM_ORDER = ['tl', 'tr', 'bl', 'br'];
    // the colour of a corner = the layer at the other end of the link
    const cmLay = (lay, pos) => lay === 'M' ? (pos === 'tr' ? 'att' : 'tk') : lay === 'A' ? (pos === 'tr' ? 'tk' : 'ml') : (pos === 'bl' ? 'att' : 'ml');
    const cmOther = (lay, pos, a) => { const k = cmLay(lay, pos); return k === 'att' ? 'Aṭṭhakathā' : k === 'ml' ? 'Mūla' : lay === 'D' ? MULATIKA : ((a && a.tikaName) || MULATIKA); };
    // lay: M, A, T (D = the Purāṇaṭīkā, a Ṭīkā); where: data-cx/ci (a nissaya word) or data-ca/cn/ck (a key of a Pāḷi layer)
    function cmHtml(lay, c, where, a) {
      if (V !== 2) return '';
      return CM_ORDER.filter(p => c[p] && c[p].length).map(p => {
        const down = p === 'tr' || p === 'br', nm = cmOther(lay, p, a);
        const t = uiT((down ? 'Explained in the {1}: click for the Staircase View' : 'Explains a word of the {1}: click for the Staircase View').replace('{1}', nm));
        return '<span class="cm cm-' + p + ' cm-' + cmLay(lay === 'D' ? 'T' : lay, p) + '" data-cm="' + p + '" ' + where + ' role="button" tabindex="-1" title="' + esc(t) + '" aria-label="' + esc(t) + '"></span>';
      }).join('');
    }
    const cmWord = (X, w) => { const c = cornersOf(X, w); return cmHtml(X.layer, c, 'data-cx="' + esc(X.id) + '" data-ci="' + w.i + '"', partOf(X)); };
    const cmClsOf = c => V !== 2 ? '' : (c.tr || c.br ? ' cm-r' : '') + (c.tl || c.bl ? ' cm-l' : '') + (c.tr || c.br || c.tl || c.bl ? ' has-cm' : '');
    const cmCls = (X, w) => cmClsOf(cornersOf(X, w));

    /* ---------------- settings ---------------- */
    const pageWide = () => S.place === 'page';
    const eff = pid => (!pageWide() && S.paraSet[pid]) ? S.paraSet[pid] : { order: S.order, place: S.place };
    const lw = (ro, my) => S.script === 'my' ? (my || ro) : S.script === 'ro' ? ro : PS(ro, S.script);   // any Pali in the chosen script
    const pali = w => lw(w.roman, w.pali);
    const pcls = () => 'p' + (S.script === 'my' ? ' my' : S.script === 'ro' ? ' ro' : ' sc sc-' + S.script);
    const tcls = () => 't ' + (S.lang === 'mm' ? 'my' : 'en lg-' + S.lang);
    /* translations: English of the first parts sits in the text itself; every other language (and the English of newer
       parts) comes from a small file per language, loaded when the reader picks it */
    const isAI = () => S.lang !== 'mm' && S.lang !== 'none';
    /* Jansen, Msg 21: an AI note ([AI: …], written in English) is shown in the word's popup in the reader's language,
       Burmese included, with no label that it is a translation (technical points, not language points). Translations:
       n.aiTr (build/ai_tr.py -> corrections/ai_notes.tsv). Missing in the chosen language: the English one, greyed. */
    function aiNote(x) {
      const n = (x && x.n) || {}; if (!n.ai) return '';
      const tr = n.aiTr || {}, l = S.lang === 'mm' ? 'my' : S.lang;
      const t = l === 'en' || l === 'none' ? n.ai : tr[l];
      if (t) return '<span class="ai-note' + (l === 'my' ? ' my' : '') + '">' + esc(t) + '</span>';
      return fbSpan('<span class="ai-note">' + esc(n.ai) + '</span>');
    }
    /* Msg 41 (Jansen D8, 26 Dec 2026: "Notes like this one from the translator should be appearing in the footnotes of
       the paragraph, not as part of the main Pali text"). The author's bracketed remarks normally sit in the notes column
       (n.author, a numbered note). Where the typists put the bracket on the meaning line ("meaning [remark]", 5 words in
       DN 1.1 / DN 1.3), the remark is cut out of the meaning and of the word's translation and becomes a numbered note of
       its paragraph (kind 'remark'), like n.author. [AI: …] is never a remark. */
    const RMK = /\s*\[(?!\s*AI:)([^[\]]+)\]\s*/;
    const remarkOf = w => { const m = w && typeof w.mm === 'string' && w.mm.match(RMK); return m ? m[1].trim() : ''; };
    const mmMain = w => { const m = (w && w.mm) || ''; return remarkOf(w) ? m.replace(RMK, ' ').trim() : m; };
    const trMain = (w, t) => (t && remarkOf(w)) ? String(t).replace(RMK, ' ').trim() : t;
    const trRemark = (w, t) => { if (!t || !remarkOf(w)) return ''; const m = String(t).match(RMK); return m ? m[1].trim() : ''; };
    const TRP = X => { const t = X && (window.NISSAYA_TR || {})[X.id]; return t && t[S.lang]; };
    const wEn = (X, w) => trMain(w, (S.lang === 'en' && w.en) ? w.en : ((TRP(X) || {}).w || {})[w.i] || '');
    const sEn = (X, st) => (S.lang === 'en' && st.en) ? st.en : ((TRP(X) || {}).s || {})[st.id] || '';
    // footnotes are keyed by f.k ("20" = the first footnote on word 20, "20.1" the next one), never by the word alone
    const fEn = (X, f) => (S.lang === 'en' && f.en) ? f.en : ((TRP(X) || {}).f || {})[f.k] || '';
    const mEn = (X, w) => ((TRP(X) || {}).m || {})[w.i] || '';
    const aEn = (X, w) => ((TRP(X) || {}).a || {})[w.i] || '';         // an author's note on a word that also has a short note
    const spEn = (X, w) => ((TRP(X) || {}).sp || {})[w.i] || '';       // the typists' spelling note
    /* Jansen, 22 Dec 2026: a note never stays untranslated. Where the chosen language has no translation of a note yet,
       the English one is shown, labelled; only where English is missing too, the Burmese. */
    const TRL = (X, l) => { const t = X && (window.NISSAYA_TR || {})[X.id]; return (t && t[l]) || {}; };
    const enNote = (X, sec, key) => (TRL(X, 'en')[sec] || {})[key] || '';
    const nl = t => emph(t).replace(/ ¶ /g, '<br><br>');
    /* Jansen, 22 Dec 2026 (Msg 19): a translation that is missing in the chosen language is shown GREYED: the English
       one if there is one, else the book's Burmese; never labelled (AI), since it is not a translation into that
       language. trOf decides item by item (word, sentence, note), so exactly the missing items are grey on every page. */
    function trOf(X, sec, key, inline) {
      const own = (S.lang === 'en' && inline) ? inline : ((TRL(X, S.lang)[sec] || {})[key] || '');
      if (own) return { t: own, fb: false };
      const en = inline || ((TRL(X, 'en')[sec] || {})[key] || '');
      return { t: en, fb: !!en };
    }
    const fbTitle = () => 'Not yet translated into ' + langName(S.lang) + '; shown in ' + 'English';
    const fbSpan = (h, my) => '<span class="tr-fb' + (my ? ' my' : '') + '" title="' + esc(my ? 'Not yet translated into ' + langName(S.lang) + '; the book’s Burmese' : fbTitle()) + '">' + h + '</span>';
    // A text is shown in the language the reader chose; where that language is not ready yet, in Burmese, with a line that says so.
    const HASEN = new WeakMap();                                     // Msg 37: asked about 40 times per redraw; the base data does not change
    const hasEn = X => { if (!HASEN.has(X)) HASEN.set(X, X.words.some(w => w.en)); return HASEN.get(X); };
    const has = (X, l) => l === 'mm' || l === 'none' || (X.langs || []).includes(l) || (l === 'en' && hasEn(X));
    function pickLang() { if (S.want == null) S.want = S.lang; S.lang = S.want; }   // Msg 19: never switch the whole text to Burmese
    const notYet = X => 'Not translated into ' + langName(S.want) + ' yet; shown in Burmese.';
    function ensureLang() {
      if (!isAI()) return;
      [A(), TN(), MN()].forEach(X => {                                // Msg 47: and the Mūla Nissaya
        if (!X || !X.tr) return;
        // the chosen language, and English beside it for notes not yet translated into that language
        [S.lang, 'en'].filter((l, j, a) => a.indexOf(l) === j && (X.langs || []).includes(l)).forEach(l => {
          const t = (window.NISSAYA_TR || {})[X.id]; if (t && t[l]) return;
          const id = 'tr-' + X.id + '-' + l; if (document.getElementById(id)) return;
          const sc = document.createElement('script'); sc.id = id; sc.src = 'data/' + X.tr + '.' + l + '.js'; sc.onload = () => render(); document.head.appendChild(sc);
        });
      });
    }
    function applySetting(field, value) {
      if (field === 'place' && value === 'page') { S.place = 'page'; S.paraSet = {}; S.scope = 'page'; }
      else if (S.scope === 'paragraph' && S.sel != null && !pageWide()) { const cur = Object.assign({}, eff(S.sel)); cur[field] = value; S.paraSet[S.sel] = cur; }
      else { S[field] = value; S.paraSet = {}; }
      save(); render();
    }
    const currentSettings = () => (S.scope === 'paragraph' && S.sel != null) ? eff(S.sel) : { order: S.order, place: S.place };
    const firstParaOnPage = () => { const w = T.words.find(w => w.page === T.pages[S.page]); return w ? w.para : null; };

    /* ---------------- controls ---------------- */
    function bind() {
      $$('tab').forEach(b => b.addEventListener('click', () => { S.mode = b.dataset.mode; save(); render(); }));
      // phone: Text | Dictionary at the bottom of the dictionary, so the way back to the text is always in sight
      $$('mswitch').forEach(b => b.addEventListener('click', () => {
        if (b.dataset.mode === 'reader') { S.mode = 'reader'; save(); phoneSheet(null); render(); return; }
        S.mode = 'dict'; save(); render(); phoneSheet('home');
        const dq = $('dict-q'); if (dq) setTimeout(() => dq.focus(), 260);
      }));
      const pc = $('pali'); if (pc) pc.addEventListener('change', () => { S.showPali = pc.checked; save(); render(); });
      /* Msg 24 (Jansen, 23 Dec 2026): two flags instead of "Language": Text (the translation) on the left, next to the
         Pali, and Web (buttons, menus and help) on the right. Each flag opens the language panel on its own tab. */
      /* Msg 37 (Jansen, 25 Dec 2026): on a computer Web stands to the left of Feedback, in its own box with its own menu;
         each flag opens the menu of its own box (an older page with both flags in one box keeps the one shared menu) */
      const lms = $$('lang-menu');
      if (lms.length) {
        const own = b => (b.closest('.lang-dd') || document).querySelector('[data-r="lang-menu"]') || lms[0];
        [$('lang-btn'), $('lang-web')].filter(Boolean).forEach(b => b.addEventListener('click', e => {
          e.stopPropagation();
          const lm = own(b), tab = b.dataset.lt || 'text', same = lm.classList.contains('show') && langTab === tab;
          langTab = tab; renderLang(); lms.forEach(m => m.classList.toggle('show', m === lm && !same));
          [$('lang-btn'), $('lang-web')].filter(Boolean).forEach(x => x.setAttribute('aria-expanded', own(x).classList.contains('show') && x.dataset.lt === langTab));
        }));
        document.addEventListener('click', e => { if (!e.target.closest('[data-r="lang-menu"]')) lms.forEach(m => m.classList.remove('show')); });
      }
      const sc = $('script');
      if (sc) {
        if (window.PaliScript) sc.innerHTML = window.PaliScript.SCRIPTS.map(x => '<option value="' + x[0] + '">' + x[1] + '</option>').join('');
        sc.addEventListener('change', () => { S.script = sc.value; save(); render(); });
      }
      $$('sub-link').forEach(a => a.addEventListener('click', e => { e.preventDefault(); openSub(a.dataset.sub); }));
      /* phones: swipe left = next page, swipe right = previous page (as in a book); nothing happens at the first or last page */
      const scr = $('scroll');
      if (scr) {
        let x0 = null, y0 = 0, t0 = 0;
        scr.addEventListener('touchstart', e => { if (e.touches.length !== 1) { x0 = null; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = Date.now(); }, { passive: true });
        scr.addEventListener('touchend', e => {
          if (x0 === null || S.mode !== 'reader') return;
          const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; x0 = null;
          if (Math.abs(dx) < 60 || Math.abs(dx) < 1.6 * Math.abs(dy) || Date.now() - t0 > 900) return;
          if (window.getSelection && String(window.getSelection())) return;
          if (dx < 0 && S.page < T.pages.length - 1) { swipeFx('left'); go(S.page + 1); }
          else if (dx > 0 && S.page > 0) { swipeFx('right'); go(S.page - 1); }
        }, { passive: true });
      }
      const ob = $('order'); if (ob) ob.addEventListener('click', () => { if (!ob.disabled) applySetting('order', currentSettings().order === 'PT' ? 'TP' : 'PT'); });
      const pl = $('place'); if (pl) pl.addEventListener('change', () => {
        if (pl.value !== 'page' && pageWide()) { S.place = pl.value; S.paraSet = {}; S.scope = 'paragraph'; S.sel = firstParaOnPage(); save(); render(); return; }
        applySetting('place', pl.value);
      });
      $$('scope-toggle').forEach(b => b.addEventListener('click', () => { if (b.disabled) return; S.scope = S.scope === 'page' ? 'paragraph' : 'page'; if (S.scope === 'paragraph' && S.sel == null) S.sel = firstParaOnPage(); save(); render(); }));
      const pv = $('prev'), nx = $('next');
      if (pv) pv.addEventListener('click', () => go(S.page - 1));
      if (nx) nx.addEventListener('click', () => go(S.page + 1));
      const sl = $('slider'), bub = $('bubble');
      if (sl) {
        sl.addEventListener('input', () => { const v = +sl.value, d = v - S.page; if (bub) { bub.innerHTML = '<b>p. ' + T.pages[v] + '</b><span>' + (d === 0 ? 'this page' : (d > 0 ? '+' : '−') + Math.abs(d) + (Math.abs(d) === 1 ? ' page' : ' pages')) + '</span>'; bub.classList.add('show'); } });
        sl.addEventListener('change', () => { if (bub) bub.classList.remove('show'); go(+sl.value); });
      }
      document.addEventListener('keydown', e => {
        if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName || '') || S.mode !== 'reader') return;
        if (document.querySelector('[data-r="guide"].show')) return;
        if (document.body.classList.contains('sc-open')) return;      // Msg 47: the Staircase View has its own keys
        if (e.key === 'ArrowRight' || e.key === 'PageDown') go(S.page + 1);
        if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(S.page - 1);
        if (e.key === 'Escape') { hidePopup(); if (S.panel && narrow()) setPanel(null); }
      });
      const q = $('dict-q'); if (q) { q.value = S.dictQ || ''; q.addEventListener('input', () => { S.dictQ = q.value; save(); renderDictResults(); }); }
      tgMountHead();   // Msg 35: Language (flags) · Target · More, in one row under Texts | Dictionary (replaces the Msg 32 selector)
      $$('font-dec').forEach(b => b.addEventListener('click', () => { S.fs = Math.max(14, S.fs - 1); save(); applyFs(); }));
      $$('font-inc').forEach(b => b.addEventListener('click', () => { S.fs = Math.min(26, S.fs + 1); save(); applyFs(); }));
      /* Msg 50 (Jansen, 29 Dec 2026): the two buttons "Mūla" and "Abhinavaṭīkā" are gone (the side panel has its × and each pane its
         dropdown); one "Side panel" button opens and closes it (on a phone it is in View) */
      if (V === 2) { const lb = document.querySelector('.layer-btns'); if (lb) { lb.querySelectorAll('[data-r="panel-btn"]').forEach(b => b.remove());
        lb.insertAdjacentHTML('afterbegin', '<button class="pbtn side" data-r="panel-btn" data-p="side" aria-pressed="false" title="Show or hide the side panel"><i></i>Side panel</button>'); } }
      $$('panel-btn').forEach(b => b.addEventListener('click', () => {
        const want = b.dataset.p;
        if (want === 'side') { if (S.panel) setPanel(null); else { panelShown = false; setPanel('both'); } return; }   // Msg 50
        if (V === 2) { if (S.panel) { if (S.panelFocus === want || !want) setPanel(null); else { S.panelFocus = want; save(); renderPanel(); syncControls(); } } else { S.panelFocus = want; setPanel('both'); } return; }
        setPanel(S.panel === want ? null : want);
      }));
      /* Msg 47 (D15 (4) A): "Three columns" in the top row of a computer from 1400 px (version 2); the side columns follow the text */
      const lbs = document.querySelector('.layer-btns');
      if (V === 2 && lbs && !$('tri-btn')) lbs.insertAdjacentHTML('beforeend', '<button class="pbtn tri" data-r="tri-btn" aria-pressed="false" title="Mūla Nissaya, Aṭṭhakathā Nissaya and Abhinavaṭīkā Nissaya side by side; the side columns follow the text"><i></i>Three columns</button>');
      $$('tri-btn').forEach(b => b.addEventListener('click', () => setTri(!(triOn() && S.panel))));
      const scr2 = $('scroll'); if (scr2) scr2.addEventListener('scroll', () => { clearTimeout(followT); followT = setTimeout(followMain, 140); }, { passive: true });
      $$('set-btn').forEach(b => b.addEventListener('click', () => { const on = document.body.classList.toggle('set-open'); b.setAttribute('aria-expanded', on); b.classList.toggle('on', on); }));
      $$('books-btn').forEach(b => b.addEventListener('click', () => document.body.classList.toggle('books-open')));
      $$('aside-x').forEach(b => b.addEventListener('click', () => document.body.classList.remove('books-open')));
      $$('back').forEach(b => b.addEventListener('click', () => back()));
      $$('fwd').forEach(b => b.addEventListener('click', () => forward()));
      $$('hist-clear').forEach(b => b.addEventListener('click', () => { S.hist = []; S.fwd = []; save(); syncControls(); toast('The history is cleared.'); }));
      $$('layer').forEach(b => b.addEventListener('click', () => switchLayer(b.dataset.l)));
      $$('feedback-open').forEach(b => b.addEventListener('click', () => openFeedback()));
      bindFeedback();
      $$('setlc-open').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); phoneSheet(null); showSetLC(true); }));
      $$('setlc-close').forEach(b => b.addEventListener('click', () => showSetLC(false)));
      const slc = $('setlc'); if (slc) slc.addEventListener('click', e => { if (e.target === slc) showSetLC(false); });
      applyTheme(); applyLook(); bindPhone();
      $$('guide-open').forEach(b => b.addEventListener('click', () => showGuide(true)));
      $$('guide-close').forEach(b => b.addEventListener('click', () => showGuide(false)));
      const g = $('guide'); if (g) g.addEventListener('click', e => { if (e.target === g) showGuide(false); });
      bindWelcome();
      document.addEventListener('click', e => { if (!e.target.closest('[data-r="popup"]') && !e.target.closest('.w') && !e.target.closest('.pw-k')) hidePopup(); });
      window.addEventListener('resize', () => { document.body.classList.toggle('narrow', narrow());
        if (document.body.classList.contains('tri') !== (triOn() && !!S.panel) || !!document.querySelector('.pn-b.split') === narrow()) { syncControls(); renderPanel(); }   // Msg 47
        if (S.mode === 'reader' && RA.wide !== null && RA.wide === narrow()) { raMount(); if (RA.on) raMark(false); } else raFit(); });
      document.body.classList.toggle('narrow', narrow());
    }
    const applyFs = () => { const tx = $('text'); if (tx) tx.style.setProperty('--fs', S.fs + 'px'); };

    /* ---------------- welcome: two tips at a time ---------------- */
    let tipAt = 0;
    const WSS = 'nissaya-welcome-shown';
    let drawTips = () => {};
    function showWelcomeNow() { const w = $('welcome'); if (!w) return; tipAt = 0; localStorage.setItem(KEY + '-welcome', ''); $('tip-again').checked = true; drawTips(); w.classList.add('show'); }
    function bindWelcome() {
      const w = $('welcome'); if (!w) return;
      const draw = () => {
        const tips = TIPS.slice(tipAt, tipAt + 2), n = Math.ceil(TIPS.length / 2), k = tipAt / 2 + 1;
        $('tips').innerHTML = tips.map((t, j) => '<div class="tip"><span class="tn">' + (tipAt + j + 1) + '</span><div><b>' + esc(t[0]) + '</b> ' + esc(t[1]) + '</div></div>').join('');
        $('tip-count').textContent = 'Tips ' + k + ' of ' + n;
        $('tip-prev').disabled = tipAt === 0; $('tip-next').disabled = tipAt + 2 >= TIPS.length;
      };
      drawTips = draw;
      $('tip-prev').onclick = () => { tipAt = Math.max(0, tipAt - 2); draw(); };
      $('tip-next').onclick = () => { tipAt = Math.min(TIPS.length - 2, tipAt + 2); draw(); };
      const close = () => { w.classList.remove('show'); localStorage.setItem(KEY + '-welcome', $('tip-again').checked ? '' : '1'); };
      $('tip-close').onclick = close;
      $('tip-help').onclick = () => { close(); showGuide(true); };
      w.addEventListener('click', e => { if (e.target === w) close(); });
      $$('tips-open').forEach(b => b.addEventListener('click', () => { showGuide(false); tipAt = 0; draw(); w.classList.add('show'); }));
      draw();
      $('tip-again').checked = !localStorage.getItem(KEY + '-welcome');
      /* Msg 26 (Jansen): the welcome appears only when the site is first opened, never when the Web language is changed
         (that reloads the page) or the page is drawn again. sessionStorage lives as long as the browser tab. */
      let seen = false; try { seen = !!sessionStorage.getItem(WSS); } catch (e) {}
      if (!localStorage.getItem(KEY + '-welcome') && !seen) w.classList.add('show');
      try { sessionStorage.setItem(WSS, '1'); } catch (e) {}
    }
    /* Msg 23 (Jansen, 23 Dec 2026; design C on every screen): the welcome popup OPENS with the languages, above the green
       greeting, so a visitor who does not read English sees at once where to choose: "Language: web | text" in the
       interface language and in English, the website (interface) language and the text (translation) language side by
       side, and "✓ from your device: vi-VN" while a value still comes from the device. Web reloads the page in that
       language (as Set L/C does); Text switches the translation at once. */
    const GLOBE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c2.8 3 2.8 16 0 19M12 2.5c-2.8 3-2.8 16 0 19"/></svg>';
    const WEBL = ['en'].concat(LANGS.map(l => l[0]).filter(c => c !== 'en')), TXTL = LANGS.map(l => l[0]).concat(['none']);
    const devRaw = () => String((navigator.languages && navigator.languages[0]) || navigator.language || 'en');
    function renderWelLang() {
      const box = $('wel-lang'); if (!box) return;
      const ui = uiLang(), wide = window.innerWidth >= 700;
      const opt = (c, w) => c === 'none' ? uiS('No translation', 'No translation') : LG[c][2] + (wide && LG[c][2] !== LG[c][1] ? ' · ' + LG[c][1] : '') + (w === 'text' && c !== 'mm' ? ' (AI)' : '');
      const sel = (w, list, cur) => { const nm = uiS(w === 'web' ? 'Website language' : 'Text language', w === 'web' ? 'Website language' : 'Text language');
        return '<span class="wl-sel">' + (LG[cur] ? flagT(cur) : flag('none')) + '<select class="notr" data-wl="' + w + '" aria-label="' + esc(nm) + '" title="' + esc(nm) + '">' +
          list.map(c => '<option value="' + c + '"' + (c === cur ? ' selected' : '') + '>' + esc(opt(c, w)) + '</option>').join('') + '</select></span>'; };
      const fromDev = !localStorage.getItem(UIKEY) || S.langSrc === 'device';
      box.innerHTML = '<div class="wl-lab">' + GLOBE + '<b><span>Language</span>' + (ui !== 'en' ? '<span class="notr"> · Language</span>' : '') + ':</b> <span class="wl-w">text</span> <span class="wl-bar">|</span> <span class="wl-w">web</span>' +
        (fromDev ? '<small class="wl-dev">✓ <span>' + esc('from your device: {1}'.replace('{1}', devRaw())) + '</span></small>' : '') + '</div>' +   // the hint on the label's line: the strip stays two lines high
        '<div class="wl-row">' + sel('text', TXTL, S.lang) + '<span class="wl-bar">|</span>' + sel('web', WEBL, ui) + '</div>'   // Msg 24: Text left, Web right;
      if (box.dataset.bound) return; box.dataset.bound = '1';
      box.addEventListener('change', e => {
        const sl = e.target.closest('select[data-wl]'); if (!sl) return;
        if (sl.dataset.wl === 'web') { localStorage.setItem(UIKEY, sl.value); location.reload(); return; }
        S.want = S.lang = sl.value; S.langSrc = 'user'; if (S.lang === 'none') S.showPali = true; save(); render();
      });
    }
    /* ---------------- Set L/C: interface language and colours ---------------- */
    const THEMES = [['sage', 'Sage', 'The reader’s own green'], ['paper', 'Paper', 'Warm cream, like a printed page'], ['sky', 'Sky', 'Cool blue-grey'],
      ['lotus', 'Lotus', 'Soft rose'], ['night', 'Night', 'Dark, for reading at night']];
    const UIKEY = 'nissaya-ui', THKEY = 'nissaya-theme';
    /* Msg 37: the language whose interface words this page loaded comes first, so the Web flag always names the language
       the buttons are in (a stored value that changed after the page loaded is followed by the reload below) */
    const uiLang = () => window.NISSAYA_UI_LANG || localStorage.getItem(UIKEY) || deviceLang();
    /* Msg 37 (Jansen's presentation, 25 Dec 2026: the previews "sometimes showed French or English in the Web-related labels";
       a refresh fixed it). Two pages of the reader open at the same time in one browser (two tabs, or the Desktop and Phone
       frames of a presentation page) share the stored settings, but each page loads the interface words only once, when it
       opens. So when one page changed the website language, the other kept its old words (French or English) while the
       stored setting already said Vietnamese. Now a page follows the other one at once: a new website language reloads it
       in that language; a new text language switches its translation. */
    window.addEventListener('storage', e => {
      if (e.storageArea && e.storageArea !== localStorage) return;
      if (e.key === UIKEY || e.key === null) {
        const now = localStorage.getItem(UIKEY), loaded = window.NISSAYA_UI_LANG || 'en';
        if (now ? now !== loaded : e.key === UIKEY) location.reload();
        return;
      }
      if (e.key === KEY && e.newValue) {
        let o = null; try { o = JSON.parse(e.newValue); } catch (x) { return; }
        if (o && o.lang && o.lang !== S.lang && (o.lang === 'none' || LG[o.lang])) { S.lang = o.lang; S.want = o.want || o.lang; S.langSrc = o.langSrc || 'user'; if (S.lang === 'none') S.showPali = true; render(); }
      }
    });
    function applyTheme() { document.body.dataset.theme = localStorage.getItem(THKEY) || 'sage'; }
    /* Msg 26 (Jansen, "add them all"): Set = colors, then A. Read aloud (the device's voice for the text language, speed
       0.8x-1.2x), B. Burmese font and line spacing, C. Study marks (each on or off, or all off = a clean reading view),
       D. Start and reset. Everything is stored in the reader's settings (localStorage 'nissaya-r7-2'); the defaults are
       the reader as it was before. */
    const MYFONTS = [['', 'Device default'], ['padauk', 'Padauk'], ['noto', 'Noto Sans Myanmar'], ['mmtext', 'Myanmar Text (Windows)']];
    const MARKS = [['ml', 'Mūla color'], ['tl', 'Abhinavaṭīkā mark'], ['fn', 'Note numbers'], ['ai', 'AI marks: [AI: …] and ※']];
    const RATES = [0.8, 0.9, 1, 1.1, 1.2], PRATES = [0.7, 0.8, 0.9, 1, 1.1];   // Msg 33: PRATES = speed of the Pāḷi words, times RATES
    let resetAsk = false;
    function applyLook() {                                           // B and C: classes on <body>, read by round6.css
      const b = document.body, f = MYFONTS.some(x => x[0] === S.myFont) ? S.myFont : '';
      MYFONTS.forEach(x => b.classList.toggle('myf-' + x[0], !!x[0] && x[0] === f));
      b.classList.toggle('lh-wide', S.lh === 'wide');
      MARKS.forEach(m => b.classList.toggle('hide-' + m[0], S.marks[m[0]] === false));
      // Padauk and Noto Sans Myanmar come from Google Fonts, loaded only when chosen (Myanmar Text is part of Windows)
      if ((f === 'padauk' || f === 'noto') && !document.getElementById('myf-link')) {
        const l = document.createElement('link'); l.id = 'myf-link'; l.rel = 'stylesheet';
        l.href = 'https://fonts.googleapis.com/css2?family=Padauk:wght@400;700&family=Noto+Sans+Myanmar:wght@400;700&display=swap'; document.head.appendChild(l);
      }
    }
    const sw = (k, on, label, extra) => '<button type="button" class="st-sw' + (on ? ' on' : '') + '" role="switch" aria-checked="' + on + '" data-st="' + k + '"' + (extra || '') + '><i class="st-knob" aria-hidden="true"></i><span>' + esc(label) + '</span></button>';
    // Msg 26b (Gemini report on browser voices): Edge's free online voices cover these languages; phones can install voices
    const RA_EDGE = 'On a Windows computer, Microsoft Edge has free voices for Burmese, Khmer, Marathi, Bengali, Tamil, Thai, Hungarian and Vietnamese. On a phone, a voice can be installed in the phone’s speech settings.';
    /* Msg 33: after a Hifihe part the next voice starts once the last Pāḷi word has had time to be said, without the about
       960 ms of silence the Hindi voice adds at its end (build/speech/trim_report.py, trim_recog.py): on by default, Set can
       turn it off. */
    const TRIM_LABEL = 'Shorter pauses between languages';
    const TRIM_HINT = 'After the Pāḷi words the next voice starts without waiting for the silence at the end of the Hindi voice. Turn it off if the end of a Pāḷi word is cut.';
    // Msg 37: Set, read aloud: keep the screen on (Screen Wake Lock), the Indian English voice, sentences joined
    const WAKE_LABEL = 'Keep the screen on while reading aloud';
    const WAKE_HINT = 'The screen does not turn off while the text is read aloud. Turn this off to save battery.';
    const ENIN_LABEL = 'One Indian English voice for the whole text';
    const ENIN_HINT = 'An Indian English voice reads the whole English text, the Pāḷi words included, without changing voices.';
    const JOIN_HINT = 'Neighbouring sentences read by the same voice are read without a pause between them.';
    const RA_NOVOICE = 'Speech is not available for {1} on this device. Another browser or device may offer a voice for it. ' + RA_EDGE;
    function renderSetLC() {
      const box = $('setlc-body'); if (!box) return;
      const th = localStorage.getItem(THKEY) || 'sage';
      // Msg 24 (Jansen): no languages here any more: they are the Text | Web flags in the top row (phone: the bar at the top)
      let h = '<h3>Colors</h3><div class="themes">' + THEMES.map(t => '<button type="button" data-th="' + t[0] + '"' + (t[0] === th ? ' class="on"' : '') + '><span class="sw sw-' + t[0] + '"><i></i><i></i><i></i></span><b>' + t[1] + '</b><small>' + t[2] + '</small></button>').join('') + '</div>';
      // A. read aloud
      const vs = S.lang === 'none' ? [] : voicesFor(S.lang), cur = (S.voices || {})[S.lang] || '', ln = langName(S.lang);
      const PS = window.PaliSpeech, hif = vs.length && S.lang !== 'hi' && PS && PS.usesHifihe && PS.usesHifihe(bcp(S.lang), { hindi: paliHindi() });
      const hvs = hif ? voicesFor('hi') : [], canChoose = vs.length && PS && PS.paliChoice && PS.paliChoice(bcp(S.lang));
      const eninPb = !!(vs.length && S.lang !== 'en' && S.lang !== 'hi' && (canChoose || hvs.length) && enINVoice());   // Msg 37
      h += '<h3>Read aloud</h3><div class="st-grid">' +
        '<label class="st-row"><span class="st-l">' + esc('Voice for {1}'.replace('{1}', ln)) + '</span>' +
        (vs.length ? '<select data-st="voice" class="notr-opt">' + '<option value="">' + esc('Automatic (the best voice of this device)') + '</option>' +
          vs.map(v => '<option class="notr" value="' + esc(v.voiceURI || v.name) + '"' + ((v.voiceURI || v.name) === cur ? ' selected' : '') + '>' + esc(v.name + (v.lang ? ' · ' + v.lang : '')) + '</option>').join('') + '</select>'
          : '<select data-st="voice" disabled><option>' + esc((S.lang === 'none' ? 'Choose a text language to hear the translation read aloud.' : 'No voice for {1} on this device').replace('{1}', ln)) + '</option></select>') + '</label>' +
        // Msg 37 (Jansen's decision on GDR question 3): English only, where the device has an Indian English voice; default off
        (S.lang === 'en' && enINVoice() ? '<div class="st-row"><span class="st-l"></span>' + sw('enin', S.enIN === true, ENIN_LABEL) + '</div>' +
          '<div class="st-row"><span class="st-l"></span><small class="st-hint" style="flex:1 1 220px;color:var(--ink-soft);font-size:12.5px">' + esc(ENIN_HINT) + '</small></div>' : '') +
        /* Msg 33 (Jansen: "machine reader will use for Pāḷi: adjusted Hindi / Selected language"): only where the device has a
           voice for the text language and a Hindi voice, and where the language's own reading is acceptable (fr, cs, ru, vi, ja) */
        /* Msg 37 (Jansen, GDR question 3, option A): a third choice "Indian English voice" (the English respelling, Prabhat
           first), only where the device has an en-IN voice; also for the other languages whose Pāḷi words the Hindi voice reads
           (then the row has "Hindi, final a held" and "Indian English voice"); English keeps its own whole-text switch */
        (canChoose || eninPb ? '<div class="st-row"><span class="st-l">' + esc('Pāḷi read by') + '</span><div class="st-seg st-seg-pb" role="group" aria-label="' + esc('Pāḷi read by') + '">' +
          [['hifihe', NAMES.HINDI_HELD]].concat(canChoose ? [['own', 'Voice for {1}'.replace('{1}', ln)]] : [], eninPb ? [['enin', 'Indian English voice']] : []).map(o => '<button type="button" data-pb="' + o[0] + '"' + ((paliBy() || 'hifihe') === o[0] ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>' + esc(o[1]) + '</button>').join('') + '</div></div>' +
          '<div class="st-row"><span class="st-l"></span><small class="st-hint" style="flex:1 1 220px;color:var(--ink-soft);font-size:12.5px">' + esc('Hindi, final a held: a Hindi voice reads the Pāḷi words in a spelling made for Pāḷi.') + '</small></div>' +
          (eninPb ? '<div class="st-row"><span class="st-l"></span><small class="st-hint" style="flex:1 1 220px;color:var(--ink-soft);font-size:12.5px">' + esc('Indian English voice: an Indian English voice reads the Pāḷi words in an English spelling.') + '</small></div>' : '') : '') +
        // Msg 32 (Jansen's answer (5) C): the Hindi voice that reads the Pāḷi words (Hifihe), for every language that uses it
        (hvs.length ? '<label class="st-row"><span class="st-l">' + esc('Voice for Pāḷi words') + '</span><select data-st="hivoice" class="notr-opt"><option value="">' + esc('Automatic (the clearest Hindi voice of this device)') + '</option>' +
          hvs.map(v => '<option class="notr" value="' + esc(v.voiceURI || v.name) + '"' + ((v.voiceURI || v.name) === (S.hiVoice || '') ? ' selected' : '') + '>' + esc(v.name + (v.lang ? ' · ' + v.lang : '')) + '</option>').join('') + '</select></label>' +
          '<div class="st-row"><span class="st-l"></span><small class="st-hint" style="flex:1 1 220px;color:var(--ink-soft);font-size:12.5px">' + esc('Pāḷi words are read by a Hindi voice, in a spelling made for Pāḷi.') + '</small></div>' : '') +
        '<div class="st-row"><span class="st-l">Speed</span><div class="st-seg" role="group" aria-label="Speed">' + RATES.map(r => '<button type="button" data-rate="' + r + '"' + (Math.abs((S.rate || 1) - r) < 0.01 ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '><span class="notr">' + r.toFixed(1) + '×</span></button>').join('') + '</div></div>' +
        // Msg 33 (Jansen: "Hindi could be slower"): the speed of the Pāḷi words, times the speed above
        (hvs.length || RA.what === 'pali' || paliRoute() === 'enin' || paliBy() === 'enin' ? '<div class="st-row"><span class="st-l">' + esc('Speed of Pāḷi words') + '</span><div class="st-seg" role="group" aria-label="' + esc('Speed of Pāḷi words') + '">' + PRATES.map(r => '<button type="button" data-prate="' + r + '"' + (Math.abs((S.paliRate || 1) - r) < 0.01 ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '><span class="notr">' + r.toFixed(1) + '×</span></button>').join('') + '</div></div>' +
          '<div class="st-row"><span class="st-l"></span><small class="st-hint" style="flex:1 1 220px;color:var(--ink-soft);font-size:12.5px">' + esc('Times the speed above.') + '</small></div>' : '') +
        // Msg 37: the switch also joins neighbouring sentences of one voice (decision 6A), so it is shown for every voice
        (vs.length || hvs.length ? '<div class="st-row"><span class="st-l"></span>' + sw('trim', !!S.trim, TRIM_LABEL) + '</div>' +
          (hvs.length ? '<div class="st-row"><span class="st-l"></span><small class="st-hint" style="flex:1 1 220px;color:var(--ink-soft);font-size:12.5px">' + esc(TRIM_HINT) + '</small></div>' : '') + '<div class="st-row"><span class="st-l"></span><small class="st-hint" style="flex:1 1 220px;color:var(--ink-soft);font-size:12.5px">' + esc(JOIN_HINT) + '</small></div>' : '') +
        (vs.length ? '<div class="st-row"><span class="st-l"></span><button type="button" class="st-btn" data-st="try">▶ Try the voice</button></div>' : '') +
        (!vs.length && S.lang !== 'none' ? '<div class="st-row"><span class="st-l"></span><small class="st-hint" style="flex:1 1 220px;color:var(--ink-soft);font-size:12.5px">' + esc(RA_EDGE) + '</small></div>' : '') +
        // Msg 37 (decision 5A): keep the screen on while reading (after the voice advice); only where the browser can (Screen Wake Lock)
        (navigator.wakeLock ? '<div class="st-row"><span class="st-l"></span>' + sw('wake', S.wake !== false, WAKE_LABEL) + '</div>' +
          '<div class="st-row"><span class="st-l"></span><small class="st-hint" style="flex:1 1 220px;color:var(--ink-soft);font-size:12.5px">' + esc(WAKE_HINT) + '</small></div>' : '') +
        // Msg 26b: Vietnamese only: well-known Pāḷi names and terms read in Vietnamese, Nam Tông or phổ thông, or as Pāḷi
        (S.lang === 'vi' ? '<div class="st-row"><span class="st-l">Names and terms</span><div class="st-seg" role="group" aria-label="Names and terms">' +
          [['namtong', 'Nam Tông'], ['phothong', 'Phổ thông'], ['off', 'Pāḷi']].map(o => '<button type="button" data-vt="' + o[0] + '"' + ((S.viTerms || 'namtong') === o[0] ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '><span class="notr">' + o[1] + '</span></button>').join('') + '</div></div>' +
          '<div class="st-row"><span class="st-l"></span><small class="st-hint" style="flex:1 1 220px;color:var(--ink-soft);font-size:12.5px">' + esc('Well-known Pāḷi names and terms are read in Vietnamese: Nam Tông (Tỳ khưu, Níp bàn) or phổ thông (Tỳ kheo, Niết bàn). “Pāḷi” reads them as Pāḷi.') + '</small></div>' : '') + '</div>';
      // B. Burmese font and line spacing
      h += '<h3>Burmese font</h3><div class="st-grid">' +
        '<label class="st-row"><span class="st-l">Font</span><select data-st="font">' + MYFONTS.map(f => '<option value="' + f[0] + '"' + (f[0] === (S.myFont || '') ? ' selected' : '') + '>' + esc(f[1]) + '</option>').join('') + '</select></label>' +
        '<div class="st-row"><span class="st-l">Line spacing</span><div class="st-seg" role="group" aria-label="Line spacing"><button type="button" data-lh="normal"' + (S.lh !== 'wide' ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>Normal</button><button type="button" data-lh="wide"' + (S.lh === 'wide' ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>Wider</button></div></div>' +
        '<div class="st-row"><span class="st-l"></span><span class="st-sample my notr">ဗုဒ္ဓံ ပဏမာမိ · ဘုရားရှင်ကို ရှိခိုးပါ၏</span></div></div>';
      // C. study marks
      const allOff = MARKS.every(m => S.marks[m[0]] === false);
      h += '<h3>Study marks</h3><div class="st-sws">' + sw('clean', allOff, 'Clean reading view (all marks off)', ' data-clean="1"') + '<div class="st-sub">' +
        MARKS.map(m => sw('mk-' + m[0], S.marks[m[0]] !== false, m[0] === 'tl' ? TK() + ' mark' : m[1])).join('') + '</div></div>';
      // D. start and reset
      h += '<h3>Start and reset</h3><div class="st-sws">' + sw('resume', S.resume !== false, 'Open where I stopped') + '</div>' +
        '<div class="st-acts"><button type="button" class="st-btn" data-st="welcome">Show the welcome again</button>' +
        (resetAsk ? '<span class="st-ask"><span>Reset all settings? Your colors, languages and reading settings go back to the defaults.</span> <button type="button" class="st-btn danger" data-st="reset-yes">Yes, reset</button> <button type="button" class="st-btn" data-st="reset-no">Cancel</button></span>'
          : '<button type="button" class="st-btn" data-st="reset">Reset all settings</button>') + '</div>';
      box.innerHTML = h;
      box.querySelectorAll('[data-th]').forEach(b => b.onclick = () => { localStorage.setItem(THKEY, b.dataset.th); applyTheme(); renderSetLC(); });
      const q = s => box.querySelector(s);
      const vSel = q('select[data-st="voice"]'); if (vSel && !vSel.disabled) vSel.onchange = () => { S.voices = Object.assign({}, S.voices, { [S.lang]: vSel.value }); if (!vSel.value) delete S.voices[S.lang]; save(); };
      const hSel = q('select[data-st="hivoice"]'); if (hSel) hSel.onchange = () => { S.hiVoice = hSel.value || ''; save(); };   // Msg 32
      box.querySelectorAll('[data-pb]').forEach(b => b.onclick = () => { S.paliBy = Object.assign({}, S.paliBy, { [S.lang]: b.dataset.pb }); save(); renderSetLC(); const nb = box.querySelector('[data-pb="' + b.dataset.pb + '"]'); if (nb) nb.focus(); });   // Msg 33
      box.querySelectorAll('[data-prate]').forEach(b => b.onclick = () => { S.paliRate = +b.dataset.prate; save(); renderSetLC(); const nb = box.querySelector('[data-prate="' + b.dataset.prate + '"]'); if (nb) nb.focus(); });
      box.querySelectorAll('[data-rate]').forEach(b => b.onclick = () => { S.rate = +b.dataset.rate; save(); renderSetLC(); });
      box.querySelectorAll('[data-vt]').forEach(b => b.onclick = () => { S.viTerms = b.dataset.vt; save(); renderSetLC(); const nb = box.querySelector('[data-vt="' + S.viTerms + '"]'); if (nb) nb.focus(); });
      if (q('[data-st="try"]')) q('[data-st="try"]').onclick = () => {
        raStop(); const it = raItems()[0], t = it ? raSplit(it.t)[0] : '';
        if (!t || !TTS()) { toast('Nothing to read on this page.'); return; }
        try { window.speechSynthesis.cancel(); } catch (e) {}
        const parts = raParts(t); parts.forEach(pt => { const u = new window.SpeechSynthesisUtterance(pt.text), v = partVoice(pt.lang); u.lang = v ? v.lang : bcp(S.lang); if (v) u.voice = v; u.rate = partRate(pt, v); window.speechSynthesis.speak(u); });
      };
      q('select[data-st="font"]').onchange = e => { S.myFont = e.target.value; save(); applyLook(); };
      box.querySelectorAll('[data-lh]').forEach(b => b.onclick = () => { S.lh = b.dataset.lh; save(); applyLook(); renderSetLC(); });
      box.querySelectorAll('.st-sw').forEach(b => b.onclick = () => {
        const k = b.dataset.st;
        if (k === 'clean') { const off = !MARKS.every(m => S.marks[m[0]] === false); MARKS.forEach(m => { S.marks[m[0]] = !off; }); }
        else if (k.startsWith('mk-')) S.marks[k.slice(3)] = S.marks[k.slice(3)] === false;
        else if (k === 'resume') S.resume = S.resume === false;
        else if (k === 'trim') S.trim = !S.trim;                    // Msg 33
        else if (k === 'wake') { S.wake = S.wake === false; wakeSync(); }   // Msg 37
        else if (k === 'enin') S.enIN = S.enIN !== true;            // Msg 37
        save(); applyLook(); renderSetLC();
        const nb = box.querySelector('[data-st="' + k + '"]'); if (nb) nb.focus();
      });
      q('[data-st="welcome"]').onclick = () => { showSetLC(false); showWelcomeNow(); };
      if (q('[data-st="reset"]')) q('[data-st="reset"]').onclick = () => { resetAsk = true; renderSetLC(); const y = q('[data-st="reset-no"]'); if (y) y.focus(); };
      if (q('[data-st="reset-no"]')) q('[data-st="reset-no"]').onclick = () => { resetAsk = false; renderSetLC(); };
      if (q('[data-st="reset-yes"]')) q('[data-st="reset-yes"]').onclick = () => {
        raStop(true);
        [KEY, KEY + '-welcome', UIKEY, THKEY, RAK + '-notes', RAK + '-mode'].forEach(k => localStorage.removeItem(k));
        try { sessionStorage.setItem(WSS, '1'); } catch (e) {}   // the page reloads: no welcome popup in the middle of a visit
        location.reload();
      };
    }
    function showSetLC(on) { const m = $('setlc'); if (!m) return; resetAsk = false; if (on) renderSetLC(); m.classList.toggle('show', on); }

    /* ---------------- phones: four buttons that hide while you read ---------------- */
    function phoneSheet(which) {                     // 'view', 'lang', 'home' or null
      const b = document.body;
      ['view', 'lang'].forEach(k => b.classList.toggle(k + '-open', which === k));
      b.classList.toggle('books-open', which === 'home');
      $$('pb').forEach(x => x.classList.toggle('on', x.dataset.k === which));
      b.classList.remove('pbar-hide');
    }
    function bindPhone() {
      $$('pb').forEach(x => x.addEventListener('click', e => {
        e.stopPropagation();
        const k = x.dataset.k, b = document.body;
        if (k === 'help') { phoneSheet(null); showGuide(true); return; }
        if (k === 'lang') {                                          // Msg 24: Text | Web, each opens its own tab
          const tab = x.dataset.lt || 'text', same = b.classList.contains('lang-open') && langTab === tab;
          langTab = tab; renderLang(); phoneSheet(same ? null : 'lang');
          $$('pb').forEach(y => y.classList.toggle('on', y.dataset.k === 'lang' && b.classList.contains('lang-open') && y.dataset.lt === langTab));
          return;
        }
        const open = k === 'home' ? b.classList.contains('books-open') : b.classList.contains(k + '-open');
        phoneSheet(open ? null : k);
      }));
      $$('sheet-back').forEach(x => x.addEventListener('click', () => phoneSheet(null)));
      renderLang();
      // the bar hides while you read on, and comes back when you scroll up
      [$('scroll'), $('sub-view')].forEach(sc => {
        if (!sc) return; let y = 0;
        sc.addEventListener('scroll', () => {
          if (!narrow()) return;
          const ny = sc.scrollTop, d = ny - y; y = ny;
          if (d > 6 && ny > 60) document.body.classList.add('pbar-hide');
          else if (d < -6 || ny < 20) document.body.classList.remove('pbar-hide');
        }, { passive: true });
      });
    }
    /* Msg 22 (Jansen): the Language button (computer: in the settings row; phone: the Language icon) offers both
       languages: "Web" = the interface (buttons, menus and help; the page reloads in it, as in Set L/C) and "Text" = the
       translation of the book. One panel for both: two tabs at the top, the list of the open tab below. */
    /* Msg 26 (Jansen): Text and Web are two buttons, so the panel has no tabs any more: the Text button opens only the
       text languages, the Web button only the website languages; a heading says which list it is. */
    let langTab = 'text';
    function langPanel() {
      const ui = uiLang(), web = langTab === 'web';
      const list = web
        ? [LG.en].concat(LANGS.filter(l => l[0] !== 'en')).map(l => '<button type="button" data-ui="' + l[0] + '"' + (l[0] === ui ? ' class="on"' : '') + '>' + flag(l[0]) + '<span>' + esc(l[1]) + '</span><em class="' + (l[0] === 'mm' ? 'my' : 'nat') + ' notr">' + esc(l[2]) + '</em></button>').join('')
        : langButtons();
      return '<div class="lg-head" data-lh="' + langTab + '"><b>' + (web ? 'Website language' : 'Text language') + '</b>' + (web ? flag(ui) : LG[S.lang] ? flag(S.lang) : flag('none')) + '<small>' + (web ? 'Buttons, menus and help' : 'The translation of the book') + '</small></div><div class="lg-list">' + list + '</div>';
    }
    function renderLang() {
      const fill = (box, head, onText) => {
        box.innerHTML = head + langPanel();
        box.querySelectorAll('[data-ui]').forEach(b => b.addEventListener('click', () => { if (b.dataset.ui === uiLang() && localStorage.getItem(UIKEY)) return; localStorage.setItem(UIKEY, b.dataset.ui); location.reload(); }));
        box.querySelectorAll('[data-lg]').forEach(b => {
          b.classList.toggle('on', b.dataset.lg === S.lang);
          const no = !has(T, b.dataset.lg); b.classList.toggle('noyet', no); b.title = no ? 'This text is not translated into ' + langName(b.dataset.lg) + ' yet' : '';
          b.addEventListener('click', e => { e.stopPropagation(); S.want = S.lang = b.dataset.lg; S.langSrc = 'user'; if (S.lang === 'none') S.showPali = true; save(); onText(); render(); });
        });
      };
      $$('lang-menu').forEach(m => fill(m, '', () => m.classList.toggle('show', false)));
      $$('lang-sheet').forEach(m => { fill(m, '<button class="sheet-back" data-r="sheet-back2">← Back to the text</button>', () => phoneSheet(null)); m.querySelector('[data-r="sheet-back2"]').onclick = () => phoneSheet(null); });
    }
    /* Msg 26 (Jansen): a small speaker beside every text language: colored when THIS device has a voice for it, grey when
       not. Decided at run time from speechSynthesis.getVoices() (the voices arrive late: voiceschanged draws it again). */
    const SPK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 9.4h3.6L12 5.5v13l-4.9-3.9H3.5z" fill="currentColor"/><path class="sv1" d="M15.6 9.2a3.9 3.9 0 0 1 0 5.6"/><path class="sv2" d="M18.3 6.6a7.6 7.6 0 0 1 0 10.8"/><path class="sx" d="M15.5 9.5l5 5M20.5 9.5l-5 5"/></svg>';
    const spkIcon = c => { const on = voicesFor(c).length > 0, t = on ? 'Speech available on this device' : 'No speech voice for this language on this device';
      return '<i class="lg-spk ' + (on ? 'on' : 'off') + '" data-spk="' + c + '" role="img" title="' + t + '" aria-label="' + t + '">' + SPK + '</i>'; };
    function langButtons() {
      return LANGS.map(l => '<button type="button" data-lg="' + l[0] + '">' + flag(l[0]) + '<span>' + esc(l[1]) + (l[0] === 'mm' ? '' : ' <small>(AI)</small>') + '</span><em class="' + (l[0] === 'mm' ? 'my' : 'nat') + ' notr">' + esc(l[2]) + '</em>' + spkIcon(l[0]) + '</button>').join('') +
        '<button type="button" data-lg="none">' + flag('none') + '<span>No translation</span><em></em><i class="lg-spk none" aria-hidden="true"></i></button>';
    }

    function showGuide(on) { const g = $('guide'); if (g) { g.classList.toggle('show', on); if (on) { const c = g.querySelector('.guide-card'); if (c) c.scrollTop = 0; } } }

    function syncControls() {
      $$('tab').forEach(b => b.classList.toggle('on', b.dataset.mode === S.mode));
      $$('mswitch').forEach(b => b.classList.toggle('on', b.dataset.mode === S.mode));
      document.body.dataset.mode = S.mode;
      $$('tab').forEach(b => b.classList.toggle('on', b.dataset.mode === (S.mode === 'sub' ? 'reader' : S.mode)));
      document.body.dataset.layer = T.layer;
      const none = S.lang === 'none';
      const pc = $('pali'); if (pc) { pc.checked = S.showPali || none; pc.disabled = none; }
      const fl = c => LG[c] ? flagT(c) : flag('none');
      document.querySelectorAll('[data-r="lgf-text"]').forEach(x => { x.innerHTML = fl(S.lang); x.title = 'Text: ' + uiS(langName(S.lang), langName(S.lang)) + (isAI() ? ' (AI)' : ''); });   // Msg 37: the language name in the interface language too
      document.querySelectorAll('[data-r="lgf-web"]').forEach(x => { const u = uiLang(); x.innerHTML = fl(u); x.title = 'Web: ' + (LG[u] ? LG[u][1] : u); });
      renderLang(); renderWelLang();
      const sc = $('script'); if (sc) { sc.value = S.script; sc.disabled = !(S.showPali || none); }
      const cs = currentSettings(), ob = $('order');
      if (ob) {
        const L = LETTER(S.lang);
        ob.innerHTML = cs.order === 'PT' ? '<span class="op">P</span><span class="bar">|</span><span class="ot">' + L + '</span>' : '<span class="ot">' + L + '</span><span class="bar">|</span><span class="op">P</span>';
        ob.disabled = none || !S.showPali;
      }
      const pl = $('place'); if (pl) { pl.value = cs.place; pl.disabled = none || !S.showPali; }
      const scopeOff = pageWide() || none || !S.showPali;
      $$('scope-toggle').forEach(b => { b.disabled = scopeOff; b.innerHTML = '<span class="sa' + (S.scope === 'page' ? ' on' : '') + '" data-sc="page">Page</span><span class="sx">⇄</span><span class="sa' + (S.scope === 'paragraph' ? ' on' : '') + '" data-sc="paragraph">Para</span>'; });   // Msg 37: Page left, Para right
      const sl = $('slider'); if (sl) { sl.max = T.pages.length - 1; sl.value = S.page; }
      const pvb = $('prev'), nxb = $('next'); if (pvb) pvb.disabled = S.page <= 0; if (nxb) nxb.disabled = S.page >= T.pages.length - 1;
      $$('pagelabel').forEach(e => e.innerHTML = '<b>' + T.pages[S.page] + '</b><span>' + (S.page + 1) + ' / ' + T.pages.length + '</span>');
      $$('ticks').forEach(e => {
        const N = T.pages.length, M = 15, a = N > M ? Math.max(0, Math.min(S.page - 7, N - M)) : 0, z = N > M ? a + M : N;
        e.classList.toggle('cut-top', a > 0); e.classList.toggle('cut-bot', z < N);
        e.innerHTML = T.pages.slice(a, z).map((p, k) => '<i class="' + (a + k === S.page ? 'on' : '') + '" title="p. ' + p + '"></i>').join('');
      });
      $$('panel-btn').forEach(b => {
        if (b.dataset.p === 'side') { b.classList.toggle('on', !!S.panel); b.setAttribute('aria-pressed', S.panel ? 'true' : 'false'); return; }   // Msg 50
        const on = V === 2 ? (S.panel && (S.panelFocus || 'mula') === b.dataset.p) : S.panel === b.dataset.p;
        b.classList.toggle('on', !!on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (b.dataset.p === 'tika') { const nm = otherName(); b.innerHTML = '<i></i>' + nm; b.classList.toggle('att', nm === 'Aṭṭhakathā'); b.title = 'Show or hide the ' + (T.layer === 'T' ? 'Aṭṭhakathā Nissaya' : (pickD() ? MULATIKA : TN() ? TK() + ' Nissaya' : TK())) + ' beside the text'; }
        else { const m = T.layer === 'M'; b.innerHTML = '<i></i>' + (m ? 'Aṭṭhakathā' : 'Mūla'); b.classList.toggle('att', m); b.title = m ? 'Show or hide the Aṭṭhakathā Nissaya beside the text' : MN() ? 'Show or hide the Mūla Nissaya beside the text' : 'Show or hide the Mūla beside the text'; }
      });
      document.body.classList.toggle('main-m', !!T && T.layer === 'M');   // Msg 47: the top bar keeps one row with the longer "Aṭṭhakathā" button
      $$('tri-btn').forEach(b => { const on = triOn() && !!S.panel; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });   // Msg 47
      document.body.classList.toggle('tri', triOn() && !!S.panel);
      document.body.classList.toggle('panel-open', !!S.panel);
      // layer switch and history
      const hasTN = !!TN();
      $$('layer').forEach(b => { b.classList.toggle('on', b.dataset.l === T.layer); b.disabled = b.dataset.l === 'T' && !hasTN && T.layer === 'A'; b.title = b.disabled ? 'The ' + TK() + ' Nissaya of this part is not typed yet. Use the ' + TK() + ' button to read the ' + TK() + ' beside the text.' : ''; });
      const last = S.hist[S.hist.length - 1], next = S.fwd[S.fwd.length - 1];
      $$('back').forEach(b => { b.hidden = V === 1 && !last; b.disabled = !last; b.innerHTML = '<span class="ar">←</span>' + (V === 3 ? '' : last ? ' Back to ' + placeName(last) : ' Back'); b.title = last ? 'Back to ' + placeName(last) : 'Nothing to go back to yet'; });
      $$('fwd').forEach(b => { b.disabled = !next; b.title = next ? 'Forward to ' + placeName(next) : 'Nothing to go forward to'; });
      $$('navgroup').forEach(g => g.hidden = S.mode !== 'reader' || (!last && !next));
      $$('layerbar').forEach(b => b.hidden = !hasTN && !last);
    }
    function placeName(h) { const X = TEXTS[h.text]; const w = h.i != null ? X.words[h.i] : null; return (X.layer === 'M' ? 'Mūla Nissaya' : X.layer === 'A' ? 'Aṭṭhakathā' : ((TEXTS[X.att] || {}).tikaName || MULATIKA)) + ' p. ' + X.pages[h.page] + (w ? ' · ' + w.roman : ''); }

    function go(i) {
      if (i < 0 || i >= T.pages.length || i === S.page) { syncControls(); return; }
      S.page = i; tnSel = null; if (S.scope === 'paragraph') S.sel = firstParaOnPage();
      save(); hidePopup(); render();
      const sc = $('scroll'); if (sc) sc.scrollTop = 0;
    }

    /* ---------------- moving between the layers ---------------- */
    function jump(text, i, flashWords, push = true) {
      const X = TEXTS[text], w = X.words[i];
      if (push) { S.hist.push({ text: S.text, page: S.page, i: lastWord }); S.hist = S.hist.slice(-30); S.fwd = []; }
      S.text = text; T = X; S.mode = 'reader'; S.page = T.pages.indexOf(w.page); S.paraSet = {}; S.sel = w.para;
      flash.words = flashWords || [i]; lastWord = i;
      save(); hidePopup(); document.body.classList.remove('books-open'); render();
    }
    let lastWord = null;
    function back() {
      const h = S.hist.pop(); if (!h) return;
      S.fwd.push({ text: S.text, page: S.page, i: lastWord });
      if (h.i != null) jump(h.text, h.i, [h.i], false); else { S.text = h.text; T = TEXTS[h.text]; S.page = h.page; save(); render(); }
    }
    function forward() {
      const h = S.fwd.pop(); if (!h) return;
      S.hist.push({ text: S.text, page: S.page, i: lastWord });
      if (h.i != null) jump(h.text, h.i, [h.i], false); else { S.text = h.text; T = TEXTS[h.text]; S.page = h.page; save(); render(); }
    }
    function nearest(cands, pageOf) {                               // the link closest to the page being read; the first one on it if several
      const cur = T.pages[S.page]; let best = null, bd = 1e9;
      cands.forEach(l => { const d = Math.abs(pageOf(l) - cur); if (d < bd) { bd = d; best = l; } });
      return best;
    }
    function switchLayer(l) {
      if (l === T.layer) return;
      if (T.layer === 'M') { toMainA(); if (l === 'T') switchLayer('T'); return; }   // Msg 47
      const withTw = links().filter(x => x.t === 't' && x.tw && x.tw.length && (T.layer === 'A' || ownTN(x, T.id)));
      if (l === 'T') {
        const tn = TN(); if (!tn) { toast('The ' + TK() + ' Nissaya of this part is not typed yet. The ' + TK() + ' is shown beside the text.'); setPanel(V === 2 ? 'both' : 'tika', 'tika'); return; }
        const l2 = nearest(withTw, x => T.words[x.a[0]].page);
        useTN(l2); jump(l2 && l2.tn ? l2.tn : tn.id, l2 ? l2.tw[0] : 0, l2 ? l2.tw : []);
      } else {
        const l2 = nearest(withTw, x => T.words[x.tw[0]].page);
        jump(A().id, l2 ? l2.a[0] : 0, l2 ? l2.a : []);
      }
    }
    function openInTika(l) {
      useTN(l); const tn = TN();
      if (tn && l.tw) { jump(tn.id, l.tw[0], l.tw); return; }
      flash.tika = l.b; setPanel(V === 2 ? 'both' : 'tika', 'tika');
      if (!tn) toast('The ' + TK() + ' Nissaya of this part is not typed yet: here is the ' + TK() + ' beside the text.');
    }
    function showInMula(l) { flash.mula = l.b; setPanel(V === 2 ? 'both' : 'mula', 'mula'); }
    let panelShown = false;                                        // the panel glides to its word only when it first opens
    function setPanel(p, focus) {
      if (!p || !S.panel) panelShown = false;
      if (!p) S.tri = false;                                         // Msg 47: closing the sidebar ends the three columns
      // Msg 47: a link opened from a word chooses the pane it needs (the reader's own choice of that pane gives way)
      if (S.panes && focus === 'tika') S.panes = [S.panes[0], null];
      if (S.panes && focus === 'mula') S.panes = [null, S.panes[1]];
      S.panel = p; if (focus) S.panelFocus = focus; save(); syncControls(); renderPanel();
      if (!p) { flash.mula = []; flash.tika = []; }
    }

    /* ---------------- books ---------------- */
    /* Msg 20 (Jansen): Search by Language + the round-4 tiles design + a row of flags under every section. */
    const partLangs = id => { const X = TEXTS[id]; return X ? LANGS.map(l => l[0]).filter(c => c !== 'none' && has(X, c)) : []; };
    const SAME_FLAG = { hi: 'हि', mr: 'म', ta: 'த' };              // three languages share India's flag: a small letter tells them apart
    const flagT = c => '<span class="sh-fl" title="' + esc(LG[c][1] + ' · ' + LG[c][2]) + '"><img src="flags/' + LG[c][3] + '.svg" alt="' + esc(LG[c][1]) + '">' + (SAME_FLAG[c] ? '<b class="notr">' + SAME_FLAG[c] + '</b>' : '') + '</span>';
    /* Msg 39 (Jansen, 25 Dec 2026): a part that can be read in every language shows one green tag "All languages" instead of
       17 flags (too much room, on the computer and on the phone); a part with fewer languages keeps its flags. */
    const langTag = id => { const ls = partLangs(id), all = LANGS.filter(l => l[0] !== 'none').length;
      return ls.length >= all ? '<span class="sh-all notr">' + esc(((window.NISSAYA_UI || {}).s || {})['All languages'] || 'All languages') + '</span>' : '<span class="sh-flags">' + ls.map(flagT).join('') + '</span>'; };
    let shelfQ = '', langMenu = false;
    /* Msg 26 (Jansen, 23 Dec 2026): every vagga and chapter fold-out starts CLOSED; the reader opens them. What was opened is
       remembered only while the page is open (not stored), and a typed search opens the matches. */
    const shelfNow = {};
    function renderBooks() {
      const el = $('books'); if (!el) return;
      const lf = LG[S.langFilter] ? S.langFilter : '';
      const q = fold(shelfQ.trim()), qw = q ? q.split(/\s+/) : [];
      const hit = (b, s, p) => !qw.length || qw.every(w => fold([b.short + ' ' + s.n, b.short + s.n, b.name, s.name, s.my, p.label].join(' ')).includes(w));
      /* Msg 25 (Jansen, 23 Dec 2026): the shelf, top to bottom: All languages (dropdown), Search (a field), Layer
         (dropdown: all, Aṭṭhakathā, Ṭīkā), Piṭaka (dropdown), the Nikāya (buttons), then Book (the vagga) and Chapter (the
         sutta) as rows with a black triangle that fold out; a chapter with sub-chapters (s.subs) folds out the same way. */
      // Layer: the interface never says a bare "Ṭīkā" (Msg 22), so the dropdown names the two ṭīkās
      const lay = ['A', 'abh', 'pur', 'M'].includes(S.shelfLayer) ? S.shelfLayer : '';
      const layerOf = p => /^Aṭṭhakathā/.test(p.label) ? 'A' : /^Abhinavaṭīkā/.test(p.label) ? 'abh' : /^Mūla Nissaya/.test(p.label) ? 'M' : 'pur';
      const shown = (b, s, p) => (p.missing || (p.id && TEXTS[p.id])) && (!lf || (p.id && partLangs(p.id).includes(lf))) && (!lay || layerOf(p) === lay) && hit(b, s, p);
      const curBook = SHELF.flatMap(pi => pi.books).find(b => b.vaggas.some(v => v.suttas.some(s => s.parts.some(p => p.id === S.text))));
      const books = SHELF.map(pi => ({ ...pi, books: pi.books.filter(b => b.vaggas.some(v => v.suttas.some(s => s.parts.some(p => shown(b, s, p))))) }));
      const allBooks = books.flatMap(pi => pi.books);
      let book = allBooks.find(b => b.short === S.shelfBook) || allBooks.find(b => b === curBook) || allBooks[0];
      const pit = books.find(pi => pi.books.includes(book));
      let h = '<div class="sh-lang"><div class="sh-lab">Search by Language</div><button type="button" class="sh-lbtn" aria-haspopup="listbox" aria-expanded="' + langMenu + '">' +
        (lf ? flagT(lf) + '<span class="notr">' + esc(LG[lf][1]) + ' · ' + esc(LG[lf][2]) + '</span>' : '<span class="sh-globe">◍</span><span>All languages</span>') + '<i>▾</i></button>' +
        (langMenu ? '<div class="sh-lmenu" role="listbox"><button type="button" data-lf=""' + (lf ? '' : ' class="on"') + '><span class="sh-globe">◍</span><span>All languages</span></button>' +
          LANGS.map(l => '<button type="button" data-lf="' + l[0] + '"' + (l[0] === lf ? ' class="on"' : '') + '>' + flagT(l[0]) + '<span class="notr">' + esc(l[1]) + ' <small>' + esc(l[2]) + '</small></span></button>').join('') + '</div>' : '') + '</div>';
      h += '<div class="sh-lab">Search book</div><form class="pk-search sh-search" autocomplete="off"><input type="search" placeholder="Find a book or sutta…" aria-label="Find a book or sutta" value="' + esc(shelfQ) + '"><button type="submit" title="Search">⌕</button></form>';
      const PITS = [['Sutta', 'Sutta Piṭaka'], ['Vinaya', 'Vinaya Piṭaka'], ['Abhidhamma', 'Abhidhamma Piṭaka'], ['Other', 'Other']];
      h += '<div class="sh-sels"><label class="sh-sel"><span class="sh-lab">Layer</span><select data-r="sh-layer" aria-label="Layer">' +
        [['', 'All layers'], ['M', 'Mūla Nissaya'], ['A', 'Aṭṭhakathā'], ['abh', 'Abhinavaṭīkā'], ['pur', MULATIKA]].filter(o => o[0] !== 'M' || Object.values(TEXTS).some(X => X.layer === 'M')).map(o => '<option value="' + o[0] + '"' + (o[0] === lay ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select></label>' +
        '<label class="sh-sel"><span class="sh-lab">Piṭaka</span><select data-r="sh-pit" aria-label="Piṭaka">' +
        PITS.map(o => { const pi = books.find(x => x.short === o[0]), ok = pi && pi.books.length;
          return '<option value="' + o[0] + '"' + (pit && pit.short === o[0] ? ' selected' : '') + (ok ? '' : ' disabled') + '>' + esc(o[1]) + (ok ? '' : ' · ' + 'not yet') + '</option>'; }).join('') + '</select></label></div>';
      if (!book) {
        h += '<div class="pk-empty">' + esc(lf ? 'Nothing can be read in this language yet.' : 'Nothing found in our texts') + '</div>';
      } else {
        h += '<div class="pk-tiles">' + pit.books.map(b => '<button type="button" class="pk-tile' + (b === book ? ' on' : '') + '" data-book="' + b.short + '"><span class="pk-chip big">' + b.short + '</span><span>' + esc(b.name) + '</span></button>').join('') + '</div>';
        h += book.vaggas.map(v => {
          const ss = v.suttas.map(s => ({ ...s, parts: s.parts.filter(p => shown(book, s, p)) })).filter(s => s.parts.length);
          if (!ss.length) return '';
          const isOpen = key => q ? true : !!shelfNow[key];
          const partBtn = p => '<button type="button" class="sh-part' + (p.id === S.text ? ' on' : '') + (p.id ? '' : ' na') + (p.missing ? ' missing' : '') + '"' + (p.id ? ' data-id="' + p.id + '"' : ' disabled') +
            (p.missing ? ' title="' + esc('This passage is in no transcript and no available book yet') + '"' : '') + '><span>' + esc(p.label) + '</span>' +
            (p.missing ? '<small>missing</small>' : langTag(p.id)) + '</button>';
          const chapter = (s, key) => {                              // a sutta (chapter), and its sub-chapters if it has any
            const k = key + '/' + s.n + (s.name || '');
            const kids = (s.subs || []).map(x => ({ ...x, parts: x.parts.filter(p => shown(book, x, p)) })).filter(x => x.parts.length || (x.subs || []).length);
            return '<details class="sh-ch" data-v="' + esc(k) + '"' + (isOpen(k) ? ' open' : '') + '><summary><b>' + (s.n || s.n === 0 ? book.short + ' ' + s.n + '</b> ' : '</b>') + esc(s.name) + ' <small class="my">' + esc(s.my || '') + '</small></summary>' +
              '<div class="sh-sutta">' + s.parts.map(partBtn).join('') + kids.map(x => chapter(x, k)).join('') + '</div></details>';
          };
          return '<details class="sh-vagga" data-v="' + esc(v.name) + '"' + (isOpen(v.name) ? ' open' : '') + '><summary>' + esc(v.name) + ' <small>' + esc(v.sub) + '</small></summary>' +
            ss.map(s => chapter(s, v.name)).join('') + '</details>';
        }).join('');
      }
      el.innerHTML = h;
      const lb = el.querySelector('.sh-lbtn');
      lb.addEventListener('click', e => { e.stopPropagation(); langMenu = !langMenu; renderBooks(); });
      el.querySelectorAll('[data-lf]').forEach(b => b.addEventListener('click', () => { S.langFilter = b.dataset.lf; langMenu = false; save(); renderBooks(); }));
      const form = el.querySelector('.sh-search'), inp = form.querySelector('input');
      form.addEventListener('submit', e => e.preventDefault());
      inp.addEventListener('input', () => { shelfQ = inp.value; const pos = inp.selectionStart; renderBooks(); const i2 = $('books').querySelector('.sh-search input'); i2.focus(); try { i2.setSelectionRange(pos, pos); } catch (e) {} });
      const sp = el.querySelector('[data-r="sh-pit"]'); if (sp) sp.addEventListener('change', () => { const pi = books.find(x => x.short === sp.value); if (pi && pi.books[0]) { S.shelfBook = pi.books[0].short; save(); renderBooks(); } });
      const sl = el.querySelector('[data-r="sh-layer"]'); if (sl) sl.addEventListener('change', () => { S.shelfLayer = sl.value; save(); renderBooks(); });
      el.querySelectorAll('[data-book]').forEach(b => b.addEventListener('click', () => { S.shelfBook = b.dataset.book; save(); renderBooks(); }));
      el.querySelectorAll('.sh-vagga, .sh-ch').forEach(d => d.addEventListener('toggle', e => { e.stopPropagation(); if (!q) shelfNow[d.dataset.v] = d.open; }));
      el.querySelectorAll('.sh-part[data-id]').forEach(b => b.addEventListener('click', () => {
        if (b.dataset.id === S.text) { document.body.classList.remove('books-open'); if (S.mode !== 'reader') { S.mode = 'reader'; save(); render(); } return; }   // same text: back to it from a project page or the dictionary
        S.hist.push({ text: S.text, page: S.page, i: null }); S.fwd = [];
        S.text = b.dataset.id; T = TEXTS[S.text]; S.page = 0; S.paraSet = {}; S.sel = firstParaOnPage(); S.mode = 'reader';
        save(); document.body.classList.remove('books-open'); render();
      }));
    }
    document.addEventListener('click', e => { if (langMenu && !e.target.closest('.sh-lang')) { langMenu = false; renderBooks(); } });

    /* ---------------- reader ---------------- */
    function groupPage() {
      const pageNo = T.pages[S.page], paras = [];
      T.words.filter(w => w.page === pageNo).forEach(w => {
        let p = paras[paras.length - 1]; if (!p || p.id !== w.para) { p = { id: w.para, sents: [] }; paras.push(p); }
        let s = p.sents[p.sents.length - 1]; if (!s || s.id !== w.sent) { s = { id: w.sent, words: [] }; p.sents.push(s); }
        s.words.push(w);
      });
      return { pageNo, paras };
    }
    const sentWords = id => T.words.filter(w => w.sent === id);
    const paraWords = id => T.words.filter(w => w.para === id);
    const added = w => w && w.add === 'mm';
    const br = (w, side) => {                                        // brackets around a run of added meanings
      if (!added(w)) return '';
      const nb = T.words[w.i + (side === 'open' ? -1 : 1)];
      return (added(nb) ? '' : '<span class="br">' + (side === 'open' ? '[AI: ' : ']') + '</span>');
    };
    /* Jansen, 22 Dec 2026: every note (the book's short notes, the author's notes, the long footnotes and the rare
       [AI: …] notes) is a numbered note right below its paragraph; the text shows only a circled number, and word boxes
       hold no notes. Numbers run per page, in reading order. */
    let noteNum = {};
    const isOtherWay = w => !!(w && w.n && typeof w.n.more === 'string' && w.n.more.trim().replace(/[။၊\s]+$/, '') === 'တစ်နည်း');
    /* Jansen, 22 Dec 2026 (Msg 17): a footnote stands on the page where the book prints it. A footnote printed on a later
       page than its word (the book has whole pages of only footnotes, e.g. DN0.1 pp. 3-4) is shown on that later page,
       under "Notes printed on this page", with "On <word> (p. X)"; the word's own page says where they continue.
       The typists' spelling notes are not numbered notes: the word box shows them. */
    const curPage = () => T.pages[S.page];
    /* Jansen, 22 Dec 2026 (Msg 18): a footnote's number stands on the word the note is about (its heading word), not on
       the transcript row where the note was typed (often an empty notes-only row after the last word of a paragraph). */
    const fAt = f => (f.about != null ? f.about : f.w);
    /* Msg 19 (Jansen, 22 Dec 2026): a footnote whose heading matches no word of the text is not put on a word; it
       stands at the foot of its page, after all paragraphs, opening with "Remark:" (Msg 20) */
    const isFree = f => !!f.free;
    const isDoubt = w => !!(w && w.n && typeof w.n.more === 'string' && w.n.more.trim() === '?');   // the typists' "?": not sure of the reading
    function notesOf(w) {
      if (!w) return [];
      const n = w.n || {}, r = [];
      if (n.more && !isOtherWay(w) && !isDoubt(w)) r.push({ k: 'm' + w.i, kind: 'more', w });
      if (n.author) r.push({ k: 'a' + w.i, kind: 'author', w });
      if (remarkOf(w)) r.push({ k: 'r' + w.i, kind: 'remark', w });   // Msg 41 (D8): a remark typed on the meaning line
      (T.footnotes || []).filter(f => !isFree(f) && fAt(f) === w.i && f.page === w.page).forEach(f => r.push({ k: 'f' + f.id, kind: 'long', w, f }));
      // AI notes ([AI: …]) are shown in the word's popup since Msg 21, in the reader's language (aiNote)
      return r;
    }
    // footnotes the book prints on this page about words on an earlier page
    const freeNotes = pageNo => (T.footnotes || []).filter(f => isFree(f) && f.page === pageNo).map(f => ({ k: 'f' + f.id, kind: 'long', w: T.words[f.w], f, free: true }));
    const pageNotes = pageNo => (T.footnotes || []).filter(f => !isFree(f) && f.page === pageNo && (T.words[fAt(f)] || {}).page !== pageNo).map(f => ({ k: 'f' + f.id, kind: 'long', w: T.words[f.w], f }));
    // later pages that carry footnotes on words of this paragraph that stand on this page
    const laterPages = (p, pageNo) => { const ids = new Set(); p.sents.forEach(s => s.words.forEach(w => ids.add(w.i))); return [...new Set((T.footnotes || []).filter(f => !isFree(f) && ids.has(fAt(f)) && f.page > pageNo).map(f => f.page))].sort((a, b) => a - b); };
    const unbrace = t => String(t || '').replace(/^\s*\{\s*/, '').replace(/\s*\}\s*$/, '');
    const oneMark = x => noteNum[x.k] ? '<sup class="fn nc" data-fn="' + x.k + '" title="Note ' + noteNum[x.k] + ' is below the paragraph">' + noteNum[x.k] + '</sup>' : '';
    const fnMarks = w => notesOf(w).map(oneMark).join('') + altsOf(w).map(a => notesOf(a).map(oneMark).join('')).join('');
    const anMark = () => '';
    /* "ဝါ" (or): the book prints the Pali word once and its second meaning after ဝါ; the typists repeat the word.
       Such a word is shown joined to the one before, with ဝါ in place of the repeated Pali. */
    /* "(တစ်နည်း)" = "another way": the book prints it before the word, then the word again with a second explanation */
    // the label follows the text language: Burmese readers see the book's own word, others "(another way)"
    const otherWay = w => isOtherWay(w)
      ? (S.lang === 'mm' ? '<span class="my alt-p ow" title="တစ်နည်း = another way: a second explanation of the same word">(တစ်နည်း)</span> ' : '<span class="alt-p ow" title="The book explains the words again in another way">(another way)</span> ') : '';
    const isAlt = (w, X) => { X = X || T; return !!(w && w.n && (w.n.alt || isOtherWay(w)) && w.i > 0 && X.words[w.i - 1] && X.words[w.i - 1].pali === w.pali); };   // ဝါ, or (တစ်နည်း) on the same word again
    /* Jansen, 22 Dec 2026: the Pali has the word once. A second meaning (ဝါ) or another reading of the word is never a
       word box of its own, in any language: the word shows once, with one asterisk for each other version, and the word
       box (popup) lists them. */
    const foldAlt = () => true;
    const altsOf = (w, X) => { X = X || T; const r = []; if (!w) return r; for (let j = w.i + 1; j < X.words.length && isAlt(X.words[j], X); j++) if (!X.words[j].drop) r.push(X.words[j]); return r; };
    const varsOf = w => (w && w.n && Array.isArray(w.n.var)) ? w.n.var : [];
    const stars = k => k > 3 ? '*' + k : '*'.repeat(k);          // 22 Dec 2026: DNT0.1 word 11 has 12 versions; "************" was unreadable
    const altMark = (w, X) => { if (isAlt(w, X)) return ''; const k = altsOf(w, X).length + varsOf(w).length; return k ? '<sup class="alt-ast" title="' + (k === 1 ? 'Another version: click the word' : k + ' other versions: click the word') + '">' + stars(k) + '</sup>' : ''; };
    /* Jansen, 22 Dec 2026 (Msg 18): a meaning the book abbreviates to its ending is shown whole. The typists' completion
       stands in round brackets, (ငါ)တို့သည်; AI's in square brackets, [AI: ငါ]တို့သည်; a meaning the book lacks, [AI: …].
       In the other languages ※ before the word's translation marks an AI completion (fills.py). */
    const aiFill = w => !!(w && (w.fill ? (w.fill.by === 'ai' || w.fill.by === 'tail') : w.cut));   // Msg 26: a tail completion is AI's too
    const fillMark = w => aiFill(w) ? '<span class="fl-mark" title="The book prints only the ending of this meaning; the digital assistant completed it">※</span>'
      : (w && w.n && w.n.ins) ? '<span class="fl-mark" title="Retyped by the digital assistant from the printed book">※</span>' : '';   // Msg 21: words retyped from the scan
    /* Msg 47 (D15): a unit of the Mūla Nissaya filled in from the MoeThi Mūla Nissaya (the Janakābhivaṃsa book lacks it) gets a
       small "MT" mark; a unit with other readings (another edition, the Chaṭṭha Saṅgāyana) or other possible translations an ⓘ */
    // Msg 50: mnFill is a list of MoeThi words put into a unit (old box data) or one object for a whole MoeThi word (word-by-word data)
    const mnFills = w => (w && w.mnFill ? [].concat(w.mnFill) : []);
    const mnMarks = (w, X) => { X = X || T; if (X.layer !== 'M' || !w) return '';
      return (w.src === 'moethi' ? '<sup class="mn-mtk notr" title="' + esc(uiT('From the MoeThi Mūla Nissaya')) + '">MT</sup>'
        : w.mnFill ? '<sup class="mn-mtk notr" title="' + esc(uiT('From the MoeThi Mūla Nissaya, p. {1}.'.replace('{1}', mnFills(w)[0].page))) + '">MT</sup>' : '') +   // MoeThi words put into this unit
        (w.alt || w.cst || w.altEn || w.paliSrc || w.mnFill || w.cstN ? '<button type="button" class="mn-i" data-mi="' + w.i + '" data-mx="' + esc(X.id) + '" title="' + esc(uiT('Other readings and translations')) + '" aria-label="' + esc(uiT('Other readings and translations')) + '">ⓘ</button>' : ''); };
    function mmFull(w) {
      if (mnFills(w).some(f => f.my) || /\[AI:/.test(w.mm || '')) return mnMm(w);   // Msg 50: a whole MoeThi word (mnFill without "my") is shown as it is      // Msg 47: a Mūla Nissaya unit with MoeThi words put in, or an [AI: …] correction
      const F = w.fill, m = mmMain(w);                               // Msg 41: without an author's remark (a note now)
      if (!F) return (w.cut ? '<span class="cut" title="The book prints only the ending of this meaning">‥</span>' : '') + esc(m);
      if (F.by === 'none') return esc(m);                            // the printed ending is already the whole meaning
      if (F.by === 'tail') return esc(m) + '<span class="fl-ai"><span class="aib">[AI: </span>' + esc(F.e || '') + '<span class="aib">]</span></span>';   // Msg 26: the missing END (ဆက်[AI: ဦးအံ့])
      if (F.by === 'ai') return '<span class="fl-ai"><span class="aib">[AI: </span>' + esc(F.s) + '<span class="aib">]</span></span>' + esc(m);   // Msg 26: .aib can be hidden (Set, AI marks)
      if (!F.s || !m.startsWith(F.s)) return esc(m);
      return '<span class="fl-t">(' + esc(F.s) + ')</span>' + esc(m.slice(F.s.length));
    }
    function mmOf(w, inBox, X) {
      const n = w.n || {};
      return (n.alt && !(inBox && isAlt(w, X)) ? '<span class="alt my" title="alternative meaning">ဝါ</span> ' : '') + mmFull(w);
    }
    function wcls(w) {
      const L = LM[w.i] || {};
      return 'w' + (L.m ? ' ml' : '') + (L.t ? ' tl' : '') + (L.x ? ' xa' : '') + (w.src === 'moethi' ? ' mn-mt' : '') + (L.u && !L.m && !L.t ? ufCls(L.u) : '') + (w.fix ? ' fx' : '') + (flash.words.includes(w.i) ? ' flash' : '') + cmCls(T, w);   // Msg 50: corner marks
    }
    const tikMark = w => (LM[w.i] && LM[w.i].t && V === 3) ? '<sup class="tik">ṭī</sup>' : '';
    const pfx = (w, h) => (w.n && w.n.pfix) ? '<span class="aib">[AI: </span>' + h + '<span class="aib">]</span>' : h;   // a Pali word corrected after the scan (Msg 18); Msg 26: .aib can be hidden
    const bare = w => !w.roman || w.roman === '-';                  // only a note of the author, no Pali word in the book
    const noteToken = w => { const m = fnMarks(w); return m ? '<span class="nt" title="A note of the author; the book prints no Pāḷi word here">' + m + '</span>' : ''; };
    // a word's translation: in the chosen language; else English, grey; else the book's Burmese meaning, grey
    function wordTr(X, w) {
      const r = trOf(X, 'w', w.i, w.en); const r0 = r.t; r.t = trMain(w, r.t);       // Msg 41: the remark is a note
      if (r0 && !r.t) return '<span class="missing">—</span>';      // the line holds only the remark (DN1.3 626: "- [remark]")
      if (r.t) return fillMark(w) + (r.fb ? fbSpan(emph(r.t)) : emph(r.t));
      return (w.mm || w.fill) ? fbSpan(mmOf(w, true, X), true) : '<span class="missing">—</span>';
    }
    function wordToken(w, order) {
      if (w.drop) return '';                                          // a line the book does not print (corrections, Msg 18)
      if (bare(w) && !w.mm) return noteToken(w);
      if (foldAlt() && isAlt(w)) return '';                         // shown in the word box of the word before
      const P = isAlt(w) ? '<span class="p my alt-p" title="ဝါ = or: a second meaning of the word before">ဝါ</span>' : T.layer === 'M' && w.role === 'remark' ? mnRemark() : '<span class="' + pcls() + '">' + otherWay(w) + (w.n && w.n.paren ? '(' : '') + pfx(w, esc(shy(pali(w)))) + (w.n && w.n.paren ? ')' : '') + tikMark(w) + '</span>';
      let Tt = '';
      if (S.lang === 'mm') Tt = '<span class="' + tcls() + '">' + br(w, 'open') + (w.mm || w.fill ? mmOf(w, true) : '<span class="missing">—</span>') + br(w, 'close') + altMark(w) + fnMarks(w) + mnMarks(w) + '</span>';
      else if (isAI()) Tt = '<span class="' + tcls() + '">' + wordTr(T, w) + altMark(w) + fnMarks(w) + mnMarks(w) + '</span>';
      else Tt = '<span class="t">' + altMark(w) + fnMarks(w) + mnMarks(w) + '</span>';
      return '<span class="' + wcls(w) + (isAlt(w) ? ' w-alt' : '') + '" data-i="' + w.i + '">' + (order === 'PT' ? P + Tt : Tt + P) + cmWord(T, w) + '</span>';
    }
    // soft hyphens in long Roman Pali words, between syllables (aspirates kh, gh … stay together)
    const VOW = 'aāiīuūeo';
    function shy(t) {
      if (S.script !== 'ro') return t;
      return t.split(' ').map(x => {
        if (x.length < 12) return x;
        let o = '', run = 0;
        for (let k = 0; k < x.length; k++) {
          const c = x[k], nx = x[k + 1] || '', prev = x[k - 1] || '';
          const cons = !VOW.includes(c) && /\p{L}/u.test(c) && c !== 'ṃ';
          const asp = c === 'h' && prev && !VOW.includes(prev) && prev !== 'ṃ';
          const startsSyl = cons && !asp && VOW.includes(nx) || (cons && !asp && nx === 'h' && VOW.includes(x[k + 2] || ''));
          if (startsSyl && k >= 3 && x.length - k >= 3 && run >= 2) { o += '\u00AD'; run = 0; }
          o += c; run++;
        }
        return o;
      }).join(' ');
    }
    const paliRun = words => words.filter(w => !isAlt(w) && !w.drop).map(w => bare(w) && !w.mm ? noteToken(w) : '<span class="' + wcls(w) + '" data-i="' + w.i + '">' + (T.layer === 'M' && w.role === 'remark' ? mnRemark() : (T.layer === 'M' ? otherWay(w) : '') + '<span class="' + pcls() + '">' + pfx(w, esc(pali(w))) + tikMark(w) + '</span>') + altMark(w) + fnMarks(w) + mnMarks(w) + cmWord(T, w) + '</span>').join(' ');   // Msg 50: corner marks. Msg 47: the Mūla Nissaya's "another way" and remark units say so
    function sentTr(piece) {
      if (S.lang === 'mm') {
        const h = piece.words.filter(w => !isAlt(w) && !w.drop).map(w => br(w, 'open') + mmFull(w) + br(w, 'close')).join(' ');
        // Msg 24: Pāḷi the book gives no Burmese meaning for (a quoted verse, a passage only named): "—", as in word mode
        return { html: h.replace(/<[^>]*>/g, '').trim() || !piece.words.some(w => !w.drop && !(bare(w) && !w.mm)) ? h : '<span class="missing" title="The book gives no Burmese meaning here">—</span>' };
      }
      /* Msg 24 (Jansen, 23 Dec 2026): a sentence that runs over a page break shows its WHOLE translation on every page it
         touches, under its Pali there, with a small note where it begins or goes on. (Before, the pages before its last
         page showed only "The translation of this sentence: on p. N →", so a page could have Pali with no translation.)
         Checked by build/tests/split_tr_test.js. Read aloud still reads it once, on the page where it begins. */
      const real = w => !w.drop && !(bare(w) && !w.mm);                // a word the book prints (not only an author's note mark)
      if (!piece.words.some(real)) return { html: '' };               // no Pali of this sentence on this page: no translation either
      const s = T.sentences[piece.id], all0 = sentWords(piece.id), all = all0.filter(real).length ? all0.filter(real) : all0, last = all[all.length - 1], here = T.pages[S.page];
      const r = trOf(T, 's', s.id, s.en);
      const note = (all[0].page !== here ? ' <span class="cont">(sentence began on p. ' + all[0].page + ')</span>' : '') +
        (last.page !== here ? ' <span class="cont">(the sentence goes on, p. ' + last.page + ' →)</span>' : '');
      return { html: (r.t ? (r.fb ? fbSpan(emph(r.t)) : emph(r.t)) : fbSpan(all.filter(w => !isAlt(w) && !w.drop && (w.mm || w.fill)).map(w => mmFull(w)).join(' '), true)) + note };   // Msg 19: no translation at all: the book's Burmese, grey
    }
    const trBlock = (pieces, cls) => '<div class="tb ' + cls + ' ' + tcls() + '">' + pieces.map(p => '<span class="ts1" data-rs="' + p.id + '">' + sentTr(p).html + '</span>').join(' ') + '</div>';   // ts1: one sentence (read aloud marks it)

    const HOW = h => h === 'ex' ? 'Explains' : 'Expanding on';
    function topicLine(pid, pageNo) {
      const tp = (T.topics || []).find(t => t.para === pid && t.page === pageNo); if (!tp) return '';
      // opening verses and other text before the first quotation expand on the whole sutta or book
      if (tp.what === 'book') return '<div class="topic tb0">' + HOW(tp.how) + ' · <b>' + esc(tp.label) + '</b></div>';
      const l = links()[tp.link];
      if (!l && T.layer !== 'A' && tp.a && tp.a.length) {
        const AW = A().words;
        return '<button class="topic tk" data-a="' + tp.a[0] + '" title="Go to these words in the Aṭṭhakathā Nissaya">' + HOW(tp.how) + ' · <b>Aṭṭhakathā</b> <span class="' + pcls() + '">' + esc(tp.a.map(i => pali(AW[i])).join(' ')) + (tp.what === 'passage' ? ' …' : '') + '</span></button>';
      }
      if (!l) return '';
      if (T.layer === 'A') {
        const MW = layerWords('mula');
        return '<button class="topic" data-k="' + l.b.join(',') + '" title="Show these words in the Mūla">' + HOW(tp.how) + ' · <b>Mūla</b> <span class="' + pcls() + '">' + esc(l.b.map(k => lw(MW[k].ro, MW[k].my)).join(' ').replace(/[‘’“”,.?;၊။]/g, '').replace(/\s+/g, ' ').trim()) + '</span></button>';
      }
      const AW = A().words;
      return '<button class="topic tk" data-a="' + l.a[0] + '" title="Go to these words in the Aṭṭhakathā Nissaya">' + HOW(tp.how) + ' · <b>Aṭṭhakathā</b> <span class="' + pcls() + '">' + esc(l.a.map(i => pali(AW[i])).join(' ')) + (tp.what === 'passage' ? ' …' : '') + '</span></button>';
    }

    const layerName = X => X.layer === 'M' ? 'Mūla Nissaya' : X.layer === 'T' ? ((TEXTS[X.att] || {}).tikaName || MULATIKA) + ' Nissaya' : 'Aṭṭhakathā Nissaya';
    function renderReader() {
      const tx = $('text'); if (!tx) return;
      linkMap();
      const { pageNo, paras } = groupPage();
      noteNum = {}; let k = 0;
      const pg = pageNotes(pageNo);
      pg.forEach(x => noteNum[x.k] = ++k);
      paras.forEach(p => p.sents.forEach(s => s.words.forEach(w => notesOf(w).forEach(x => noteNum[x.k] = ++k))));
      const fr = freeNotes(pageNo);
      fr.forEach(x => noteNum[x.k] = ++k);
      const freeBox = fr.length ? '<section class="para pgnotes freenotes"><div class="pnotes"><ol>' + fr.map(x => noteItem(x, pageNo)).join('') + '</ol></div></section>' : '';
      const later = p => { const ps = laterPages(p, pageNo); return ps.length ? '<div class="fn-later">' + esc('More notes on words of this paragraph are printed on') + ' ' + ps.map(n => '<button class="go-page" data-page="' + n + '">p. ' + n + ' →</button>').join(' ') + '</div>' : ''; };
      const pnotes = p => { const xs = []; p.sents.forEach(s => s.words.forEach(w => notesOf(w).forEach(x => xs.push(x)))); return (xs.length ? '<div class="pnotes"><ol>' + xs.map(x => noteItem(x, pageNo)).join('') + '</ol></div>' : '') + later(p); };
      // notes the book prints on this page about words on earlier pages (a page of only notes, or notes running on)
      const pgBox = pg.length ? '<section class="para pgnotes"><div class="ph"><span class="pn">' + esc(paras.length ? 'Notes printed on this page about words on earlier pages' : 'On this page the book prints only notes of the author, about words on earlier pages.') + '</span></div><div class="pnotes"><ol>' + pg.map(x => noteItem(x, pageNo)).join('') + '</ol></div></section>' : '';
      const onlyTr = !S.showPali && S.lang !== 'none';
      const head = p => {
        const P = T.paragraphs[p.id], pw = paraWords(p.id), began = pw[0].page < pageNo, goesOn = pw[pw.length - 1].page > pageNo;
        return { goesOn, badge: (P.num || began ? '<div class="ph">' + (P.num ? '<span class="pn">¶ ' + P.num + '</span>' : '') + (began ? '<span class="pc">continued from p. ' + (pageNo - 1) + '</span>' : '') + '</div>' : '') + topicLine(p.id, pageNo) };
      };
      let html;
      if (S.lang !== 'none' && pageWide() && !onlyTr) {
        const ph = paras.map(p => { const h = head(p); return '<section class="para pw" data-p="' + p.id + '">' + h.badge + '<div class="pb">' + p.sents.map(s => paliRun(s.words)).join(' ') + (h.goesOn ? ' <span class="more">…</span>' : '') + '</div>' + pnotes(p) + '</section>'; }).join('');
        const th = '<section class="pagetr"><div class="ph"><span class="pn">Translation of page ' + pageNo + '</span></div>' + paras.map(p => trBlock(p.sents, 'tp')).join('') + '</section>';
        html = paras.length ? (S.order === 'PT' ? ph + th : th + ph) : '';
      } else {
        html = paras.map(p => {
          const h = head(p), e = eff(p.id); let body;
          if (onlyTr) body = trBlock(p.sents, 'solo');
          else if (S.lang === 'none') body = '<div class="pb">' + p.sents.map(s => paliRun(s.words)).join(' ') + '</div>';
          else if (e.place === 'word') body = '<div class="pb words">' + p.sents.map(s => s.words.map(w => wordToken(w, e.order)).join(' ')).join(' ') + '</div>';
          else if (e.place === 'sentence') body = p.sents.map(s => { const pb = '<div class="pb sp">' + paliRun(s.words) + '</div>', tb = trBlock([s], 'ts'); return '<div class="sent sbtn" data-s="' + s.id + '">' + (e.order === 'PT' ? pb + tb : tb + pb) + '</div>'; }).join('');
          else { const pb = '<div class="pb">' + p.sents.map(s => paliRun(s.words)).join(' ') + '</div>', tb = trBlock(p.sents, 'tpar'); body = e.order === 'PT' ? pb + tb : tb + pb; }
          const sel = S.scope === 'paragraph' && !pageWide() && S.sel === p.id && S.showPali && S.lang !== 'none';
          return '<section class="para' + (sel ? ' sel' : '') + '" data-p="' + p.id + '">' + h.badge + body + (h.goesOn ? '<div class="goes">continues on p. ' + (pageNo + 1) + ' →</div>' : '') + pnotes(p) + '</section>';
        }).join('');
      }
      /* Msg 50 (Jansen, 29 Dec 2026): the layer of the main text is chosen in a dropdown like the sidebar's (Mūla Nissaya, Aṭṭhakathā
         Nissaya, Abhinavaṭīkā Nissaya); a change opens the new layer at the place being read (mainTo). The key to the corner marks
         stands under it. */
      const ml = V === 2 ? mainLayers() : [];
      const mhead = ml.length > 1 ? '<select class="pn-pick main-pick" data-r="main-layer" title="Main text: choose its layer" aria-label="Main text: choose its layer">' +
          ml.map(l => '<option value="' + l + '"' + (l === T.layer ? ' selected' : '') + '>' + esc(l === 'M' ? 'Mūla Nissaya' : l === 'A' ? 'Aṭṭhakathā Nissaya' : TK() + ' Nissaya') + '</option>').join('') + '</select><span class="ptitle">' + esc(T.short) + '</span>'
        : '<span class="ptitle">' + esc(layerName(T) + ': ' + T.short) + '</span>';
      tx.innerHTML = '<div class="page-head' + (ml.length > 1 ? ' ph-pick' : '') + '">' + mhead + '<span class="pno">page ' + pageNo + '</span></div>' + (V === 2 ? '<div class="pn-k cm-k main-k">' + cmLegend(T.layer) + '</div>' : '') + (T.layer === 'M' ? mnTop(T) : '') + pgBox + html + freeBox;
      const mls = tx.querySelector('[data-r="main-layer"]'); if (mls) mls.addEventListener('change', () => mainTo(mls.value));
      tx.classList.add('interlinear');
      tx.querySelectorAll('.para').forEach(sec => sec.addEventListener('click', () => {
        if (S.scope !== 'paragraph' || pageWide()) return;
        const id = +sec.dataset.p; if (S.sel !== id) { const was = currentSettings(); S.sel = id; save(); syncControls(); tx.querySelectorAll('.para').forEach(x => x.classList.toggle('sel', +x.dataset.p === id));
          const now = currentSettings(); if (S.panel && (was.place !== now.place || was.order !== now.order)) renderPanel(); }   // Msg 32: the sidebar follows the setting of the paragraph now chosen
      }));
      // one click or tap: the word box with its choices; a second one on the same word within 350 ms: straight to the
      // first sidebar choice of that box (Jansen, 22 Dec 2026)
      tx.querySelectorAll('.w').forEach(el => el.addEventListener('click', ev => {
        if (ev.target.closest('.fn, .mn-i')) return; ev.stopPropagation();
        const i = +el.dataset.i, now = ev.timeStamp;        // the event's own time: a slow first click does not eat the gap
        if (lastTap.i === i && now - lastTap.t < 350 && quickSide(i)) { lastTap = { i: -1, t: 0 }; const sel = window.getSelection && window.getSelection(); if (sel) sel.removeAllRanges(); return; }
        lastTap = { i, t: now };
        const sec = el.closest('.para'); if (sec) sec.click(); showPopup(i, el);
      }));
      tx.querySelectorAll('.w').forEach(el => el.addEventListener('mousedown', ev => { if (ev.detail > 1) ev.preventDefault(); }));
      tx.querySelectorAll('.sbtn').forEach(el => el.addEventListener('click', ev => { if (ev.target.closest('.w, .fn')) return; ev.stopPropagation(); showSentCard(+el.dataset.s, el.querySelector('.tb') || el); }));
      // a note number: the note itself is right below the paragraph
      tx.querySelectorAll('.fn').forEach(el => el.addEventListener('click', ev => { ev.stopPropagation(); const t = tx.querySelector('[data-fnr="' + el.dataset.fn + '"]'); if (t) { toast('Please read note ' + noteNum[el.dataset.fn] + ' below the paragraph.'); scrollInto(t, null, true); t.classList.add('flash'); setTimeout(() => t.classList.remove('flash'), 1600); } }));
      // "On <word> (p. 2)" and "printed on p. 3 →": go to that page, the word lit
      tx.querySelectorAll('.go-page').forEach(el => el.addEventListener('click', ev => {
        ev.stopPropagation(); const n = +el.dataset.page, ix = T.pages.indexOf(n); if (ix < 0) return;
        S.hist.push({ text: S.text, page: S.page, i: null }); S.fwd = [];
        if (el.dataset.i) flash.words = [+el.dataset.i];
        S.page = ix; S.sel = firstParaOnPage(); save(); render(); window.scrollTo(0, 0);
      }));
      tx.querySelectorAll('.topic').forEach(el => el.addEventListener('click', ev => {
        ev.stopPropagation();
        if (el.dataset.k) showInMula({ b: el.dataset.k.split(',').map(Number) });
        else { const i = +el.dataset.a; jump(A().id, i, [i]); }
      }));
      const f = tx.querySelector('.w.flash');
      if (f) { setTimeout(() => scrollInto(f, null, true), 60); setTimeout(() => tx.querySelectorAll('.w.flash').forEach(x => x.classList.remove('flash')), 2800); }
      flash.words = [];
      renderNotes(pageNo);
      const ttl = $('title'); if (ttl) ttl.textContent = layerName(T) + ': ' + T.title;      // Msg 19: which nissaya, in the same line
      const sub = $('subtitle');
      if (sub) sub.innerHTML = '<span class="my">' + esc(T.titleMy) + '</span> · Book pp. ' + T.pages[0] + '–' + T.pages[T.pages.length - 1] + (T.checked ? '<br><span class="chk-ai">' + esc((((window.NISSAYA_UI || {}).s || {})[T.checked]) || T.checked) + '</span>' : '') + (S.lang !== S.want ? '<br><span class="lg-not">' + esc(notYet(T)) + '</span>' : '');
      const pr = $('prog'); if (pr) pr.style.width = ((S.page + 1) / T.pages.length * 100) + '%';
      // Msg 23: read aloud: a page turned by hand (or another text or language) stops it; otherwise the sentence stays lit
      if (RA.on && (RA.text !== S.text || RA.page !== S.page || RA.lang !== S.lang)) raStop(true);
      raMount(); if (RA.on) raMark(false);
    }

    /* Msg 19: a spelling corrected in a note (the typists' or AI's correction) reads as corrected; a click on it opens
       a small box with what the original book prints. orig = [[corrected piece, the book's piece], …] */
    function corrMark(mm, orig) {
      let h = esc(mm);
      (orig || []).forEach(([nw, old]) => { const e = esc(nw), k = h.indexOf(e); if (k >= 0) h = h.slice(0, k) + '<span class="corr" data-orig="' + esc(old) + '">' + e + '</span>' + h.slice(k + e.length); });
      return h;
    }
    document.addEventListener('click', ev => {
      const old = document.querySelector('.corr-pop'); if (old) old.remove();
      const c = ev.target.closest && ev.target.closest('.corr'); if (!c) return;
      ev.stopPropagation(); ev.preventDefault();
      const b = document.createElement('div'); b.className = 'corr-pop';
      b.innerHTML = esc('Original book:') + ' <span class="my">' + esc(c.dataset.orig) + '</span>';
      document.body.appendChild(b);
      const r = c.getBoundingClientRect();
      b.style.left = Math.max(8, Math.min(window.innerWidth - b.offsetWidth - 8, r.left + window.scrollX)) + 'px';
      b.style.top = (r.bottom + window.scrollY + 6) + 'px';
    }, true);
    function renderNotes() { const el = $('notes'); if (el) el.innerHTML = ''; }     // notes now stand under their paragraphs
    /* One note under the paragraph: in Burmese (or Pali only) the book's text; in another language its translation,
       with the book's Burmese folded away; where that language has no translation yet, the Burmese. */
    function noteItem(x, pageNo) {
      const n = x.w.n || {}, num = noteNum[x.k];
      let who = bare(x.w) ? '' : '<span class="nw ' + pcls() + '">' + esc(pali(x.w)) + '</span> ';
      let mm = '', e = '', sec = '', key = '', how = '';
      if (x.kind === 'long') {
        mm = unbrace(x.f.mm); sec = 'f'; key = x.f.k; e = isAI() ? fEn(T, x.f) : '';
        // the word the footnote is about: its heading names it, or it continues the note before, or the word it stands on
        const aw = T.words[x.f.about != null ? x.f.about : x.f.w] || x.w;
        if (aw.page !== pageNo) who = '<span class="fn-on">Note on</span> <button class="go-page nw ' + pcls() + '" data-page="' + aw.page + '" data-i="' + aw.i + '" title="Go to this word">' + esc(pali(aw)) + ' <span class="fn-pg">(p. ' + aw.page + ')</span></button> ';
        else if (!bare(aw)) who = '<span class="nw ' + pcls() + '">' + esc(pali(aw)) + '</span> ';
        if (x.f.how === 'continued') how = '<div class="fn-how">Continues the note before.</div>';
        if (x.free) { who = /^[\s{]*(မှတ်ချက်|အမှာ)/.test(x.f.mm || '') ? '' : '<span class="fn-free">' + esc('Remark:') + '</span> '; how = ''; }      // Msg 20 (2): "in a simple way: Remark: ..."; a note that is itself headed မှတ်ချက် / အမှာ (Remark) is not labelled twice
      }
      else if (x.kind === 'more') { mm = n.more; sec = 'm'; key = x.w.i; e = isAI() ? mEn(T, x.w) : ''; }
      // author's notes: section "a" since tr_sync (22 Dec 2026); older packs kept them in "m" when the word had no other note
      else if (x.kind === 'author') { mm = n.author; sec = 'a'; key = x.w.i; e = isAI() ? (aEn(T, x.w) || (n.more ? '' : mEn(T, x.w))) : ''; if (!e && !n.more && enNote(T, 'm', key)) sec = 'm'; }
      // Msg 41 (D8): the author's remark from the meaning line; its translation is the bracketed part of the word's translation
      let rfb = false;
      if (x.kind === 'remark') { mm = remarkOf(x.w); sec = 'w'; key = x.w.i;   // its translation is part of the word's (section w)
        if (isAI()) { e = trRemark(x.w, S.lang === 'en' && x.w.en ? x.w.en : (TRL(T, S.lang).w || {})[key]); if (!e && S.lang !== 'en') { e = trRemark(x.w, x.w.en || enNote(T, 'w', key)); rfb = !!e; } } }
      if (x.kind === 'ai') return '<li data-fnr="' + x.k + '"><b class="nc">' + num + '</b><div>' + who + '<span class="ai-note">' + esc(n.ai) + '</span></div></li>';
      let fb = rfb;
      if (x.kind !== 'remark' && isAI() && !e && S.lang !== 'en') { e = enNote(T, sec, key); fb = !!e; }
      const useTr = isAI() && e;
      const mmH = corrMark(mm, x.kind === 'long' ? x.f.orig : x.kind === 'more' ? n.origMore : x.kind === 'author' ? n.origAuthor : null);
      const body = useTr
        ? (fb ? fbSpan(nl(e)) : '<span class="fn-en lg-' + S.lang + '">' + nl(e) + '</span> <small class="muted">(AI)</small>') + '<details class="fn-bk"><summary>Burmese (the book)</summary><div class="fn-mm my">' + mmH + '</div></details>'
        : (isAI() ? fbSpan(mmH, true) : '<span class="fn-mm my">' + mmH + '</span>');
      return '<li data-fnr="' + x.k + '" data-sec="' + sec + '" data-key="' + esc(String(key)) + '"><b class="nc">' + num + '</b><div>' + who + how + body + '</div></li>';
    }

    /* ---------------- read aloud (Msg 23, Jansen 23 Dec 2026) ----------------
       Computer (900 px and wider): in the page's head line, next to "PAGE n" (design A). Phone and tablet: ONE sticky row
       under the page head (design C's listen bar, changed by Jansen): [Read aloud | Pause] [■] ☐ notes [page ◯ all] 1 / 12.
       Only the translation in the chosen text language is read: never the Pali, never a grey fallback, the notes only when
       "notes" is ticked. Sentence by sentence (the part's sentence translations; Burmese = the book's own meanings of the
       words), with the device's voice for that language (speechSynthesis). "page" reads this page; "all" turns the pages by
       itself and goes on into the next parts of the same printed book (SHELF order, same layer). Turning the page by hand
       stops it. Pause = cancel, and Resume starts the same sentence again (pause() is unreliable on Android).
       Msg 26 (Jansen, 23 Dec 2026): the controls are ALWAYS shown, on the computer and on the phone. When this device has no
       voice for the text language (or the text is not translated into it, or the language is "none"), they are grey
       (aria-disabled, still reachable with Tab) and their tooltip says why; another browser or device may have a voice.
       Pāḷi words inside a translation: js/palispeech.js (window.PaliSpeech.plan) cuts a piece into parts [{text, lang}];
       each part is spoken with a voice of its language (else the reader's voice). Voice and speed: Set (S.voices, S.rate). */
    const RAK = 'nissaya-ra';
    const RA = { on: false, paused: false, items: [], i: 0, text: null, page: -1, lang: null, gen: 0, utt: null, shown: null, wide: null,
      notes: localStorage.getItem(RAK + '-notes') === '1', mode: localStorage.getItem(RAK + '-mode') === 'all' ? 'all' : 'page',
      // Msg 37 (Jansen, 25 Dec 2026: "turn the 'notes' checkbox into a dropdown"): what the speaker reads: 'notes' = the
      // translation (the notes when the checkbox beside the dropdown is ticked) | 'pali' = the Pāḷi text itself; kept on the device
      what: localStorage.getItem(RAK + '-what') === 'pali' ? 'pali' : 'notes' };
    const TTS = () => typeof window.speechSynthesis !== 'undefined' && !!window.speechSynthesis && typeof window.SpeechSynthesisUtterance !== 'undefined';
    const bcp = c => c === 'mm' ? 'my' : c;
    const vLang = v => String((v && v.lang) || '').replace(/_/g, '-').toLowerCase();   // Msg 26b: Android reports hi_IN, vi_VN
    /* Msg 37 (agent voices, slow old computers): every redraw asked getVoices() about 40 times (the speaker beside each of
       the 18 languages, in two menus); with Edge's about 550 online voices that was about 110 ms per page turn with the CPU
       4 times slower. The list is now kept until voiceschanged, or 2 s (an empty list is never kept). */
    const VC = { at: 0, all: null, by: {} };
    function allVoices() {
      if (VC.all && VC.all.length && Date.now() - VC.at < 2000) return VC.all;
      let vs = []; try { vs = Array.from(window.speechSynthesis.getVoices() || []); } catch (e) { vs = []; }
      VC.all = vs; VC.at = Date.now(); VC.by = {}; return vs;
    }
    function voicesFor(c) {
      if (!TTS() || !c || c === 'none') return [];
      const vs = allVoices();
      if (!VC.by[c]) VC.by[c] = vs.filter(v => v && !/undefined/i.test(String(v.name || '') + ' ' + vLang(v)) && vLang(v).split('-')[0] === bcp(c));   // Msg 28: Edge 150 listed broken "undefined" voices
      return VC.by[c].slice();
    }
    /* the reader's voice: the one chosen in Set for this language (S.voices), else the best one of the device */
    function readerVoice() { const uri = (S.voices || {})[S.lang], vs = voicesFor(S.lang); return (uri && vs.find(v => (v.voiceURI || v.name) === uri)) || bestVoice(S.lang); }
    /* Msg 32 (Jansen's answer (5) C): the Hindi voice that reads the Pāḷi words: the one chosen in Set (S.hiVoice), else the
       clearest one of the device as measured (build/review/msg31/speech_fixes.md): Microsoft Madhur, then Swara, then the best */
    function hindiVoice() {
      const vs = voicesFor('hi'); if (!vs.length) return null;
      const uri = S.hiVoice, chosen = uri && vs.find(v => (v.voiceURI || v.name) === uri);
      // Edge names them in Latin or in Devanagari, by the browser's language ("Microsoft मधुर Online (Natural) - Hindi (India)")
      const h = chosen || vs.find(v => /Madhur|मधुर/i.test(v.name || '')) || vs.find(v => /Swara|स्वरा/i.test(v.name || '')) || bestVoice('hi');
      // Msg 37 (agent chrome-hindi): Chrome's network voice "Google हिन्दी" did not answer: a Hindi voice of the device instead
      return hiBad(h) ? vs.find(v => !hiBad(v) && v.localService !== false) || vs.find(v => !hiBad(v)) || h : h;
    }
    /* Msg 37 (agent chrome-hindi; Jansen: the first Pāḷi words not heard in Vietnamese, "Chrome, Dell 7770"). Chrome's Hindi
       voice on Windows is "Google हिन्दी", a NETWORK voice (localService false): Chrome's own Google voice extension fetches
       each utterance from Google when its turn comes and plays it in its own page. Measured in Chrome 149 on the 7770
       (build/review/msg37/chrome-hindi.md): when Chrome has not used it for a while, the first Hindi part starts up to 3.5 s
       after its turn (4.8 s as the first utterance); without network the speech queue stops (no end, no error); and when Chrome cannot use the voice
       it ends the Hindi utterance at once (0-10 ms) without sound, so the reader's voice went on as if the Pāḷi words were
       not there. NETW: when the network voice last spoke (at); which Hindi voice failed (name), when (bad) and for how
       long it is avoided (ms). netHi(v): such a network voice. hiBad(v): v failed lately: hindiVoice() takes another
       Hindi voice of the device, else raPlan() gives the Pāḷi to the reader's own voice (its spelling). */
    const NETW = { at: 0, bad: 0, ms: 0, name: '' }, NETW_IDLE = 25000, NETW_BAD = 300000, NETW_MS = 9000;
    const netHi = v => !!v && v.localService === false && /^Google/i.test(v.name || '');
    const hiBad = v => !!v && NETW.bad > 0 && Date.now() - NETW.bad < NETW.ms && (v.name || '') === NETW.name;
    const hiFail = (v, ms) => Object.assign(NETW, { bad: Date.now(), ms, name: (v && v.name) || '' });
    /* Msg 37: the voice routing is kept in ONE place: paliRoute() says who reads the Pāḷi, partVoice() gives the voice of a
       part, raPlan() the spelling. 'enin' = one Indian English voice reads the whole English text, Pāḷi included (Set,
       English only, default off; Jansen's decision on GDR question 3); 'plan' = PaliSpeech.plan's choice ("Hindi, final a
       held", the language's own voice or its own script). A player for pre-made Pāḷi clips can be added here as one more
       route. EN_IN_SPELL = how the Pāḷi words reach the Indian English voice (measured with build/speech/measure.py on the
       190 words of DN 0.1, build/review/msg37/speech-modes.md): 'respell' = the reader's English respelling (phone errors:
       Prabhat 10.5 %, Neerja 13.6 %; Pāḷi as written 31.2 %, without diacritics 16.0-17.6 %; the Devanagari spelling gives no
       sound from the online en-IN voices; "Hindi, final a held" 5.0 %). Prabhat first: the fewer errors. */
    const EN_IN_SPELL = 'respell';
    function enINVoice() {
      const vs = voicesFor('en').filter(v => vLang(v) === 'en-in'); if (!vs.length) return null;
      const nm = v => String(v.name || '');
      return vs.find(v => /Prabhat/i.test(nm(v))) || vs.find(v => /Neerja/i.test(nm(v)) && !/Expressive/i.test(nm(v))) || vs.find(v => /Neerja/i.test(nm(v))) ||
        vs.slice().sort((a, b) => (/natural|neural|online|google/i.test(nm(b)) ? 1 : 0) - (/natural|neural|online|google/i.test(nm(a)) ? 1 : 0))[0];
    }
    const paliRoute = () => S.lang === 'en' && S.enIN === true && enINVoice() ? 'enin' : 'plan';
    /* Msg 37 (pali-audio): pre-made Pāḷi audio (js/paliclips.js: Piper pratham + Dhamma.Gift's Pāḷi rules, one audio file per
       printed page on Hugging Face). Jansen, 25 Dec 2026 (question 5): the male "Hindi, final a held" voice stays the
       default; the clips are the FALLBACK where the device has NO Hindi voice (many Android phones), on by default there.
       ?clips=1 or localStorage "nissaya-clips" = "1" turns them on on any device (test); "nissaya-clips-base" may point to
       another folder. Used only for a part whose page index exists (PaliClips.ready): a part without one keeps the reading
       it had before. Not for a Hindi or Burmese text, the Indian English voice, or when Set says "Voice for <language>"
       reads the Pāḷi. Report: build/review/msg37/pali-audio.md */
    const CLIPS = { flag: (() => { try { return /[?&]clips=1(&|$)/.test(location.search) || localStorage.getItem('nissaya-clips') === '1'; } catch (e) { return false; } })(), js: null };
    function clipsWanted() {
      if (S.lang === 'hi' || S.lang === 'mm' || paliRoute() === 'enin' || paliHindi() === false || paliBy() === 'enin') return false;
      return CLIPS.flag || !voicesFor('hi').length;
    }
    function clipsPrep() {                                           // paliclips.js and this part's page index (a Promise)
      const id = T && T.layer !== 'M' && T.id;                     // Msg 47: the Mūla Nissaya has no pre-made Pāḷi audio (yet)
      if (!CLIPS.js) CLIPS.js = window.PaliClips ? Promise.resolve() : new Promise(res => {
        const el = document.createElement('script'); el.src = 'js/paliclips.js';
        el.onload = () => { try { const b = localStorage.getItem('nissaya-clips-base'); if (b && window.PaliClips) window.PaliClips.base = b; } catch (e) {} res(); };
        el.onerror = () => res();
        document.head.appendChild(el);
      });
      return CLIPS.js.then(() => window.PaliClips && id ? window.PaliClips.load(id) : null);
    }
    const clipsOn = () => clipsWanted() && !!window.PaliClips && !!T && window.PaliClips.ready(T.id);
    /* the parts of one piece with clips: plan() gave the Pāḷi runs as written (lang 'hi'); a run with a clip keeps it in
       .clip and gets its live form (Hifihe) as .text for the fallback; without a Hindi voice a run without a clip goes to
       the reader's own voice (respelling) */
    function clipParts(parts, o) {
      const C = window.PaliClips, P = window.PaliSpeech, hasHi = voicesFor('hi').length > 0;
      return parts.flatMap(x => {
        if (x.lang !== 'hi') return [x];
        const resp = () => P.plan(x.text, Object.assign({}, o, { route: 'respell', hindiStyle: undefined })).map(y => ({ text: String(y.text), lang: y.lang || null })).filter(y => y.text.trim());
        if (C.has(x.text)) {                                         // the fallback if the clip fails: Hindi voice, else the respelling
          if (hasHi || !P) return [{ text: C.live(x.text), lang: 'hi', clip: x.text }];
          const r = resp(); return r.length ? [{ text: r.map(y => y.text).join(' '), lang: r[0].lang, clip: x.text }] : [];
        }
        if (hasHi || !P) return [{ text: C.live(x.text), lang: 'hi' }];
        return resp();
      });
    }
    /* Msg 37: the language whose Pāḷi voice reads the Pāḷi mode: the text language when this device has a voice for it,
       else the Hindi voice ("Hindi, final a held"), else an English voice */
    function paliLang() {
      if (S.lang !== 'none' && voicesFor(S.lang).length) return S.lang;
      if (voicesFor('hi').length) return 'hi';
      return voicesFor('en').length ? 'en' : null;
    }
    /* a voice for one part of PaliSpeech.plan(): its own language (exact region first), else the reader's voice */
    function partVoice(lang) {
      VC.all = null;                                                 // Msg 37: speaking always asks the browser (no kept list)
      if (paliRoute() === 'enin') return enINVoice();               // Msg 37: one Indian English voice for everything
      const l = String(lang || '').replace(/_/g, '-').toLowerCase(), base = l.split('-')[0] === 'mm' ? 'my' : l.split('-')[0];
      if (l === 'en-in' && paliBy() === 'enin') { const e = enINVoice(); if (e) return e; }   // Msg 37: "Pāḷi read by" Indian English voice
      if (!base || base === bcp(S.lang)) return readerVoice();
      if (base === 'hi') { const h = hindiVoice(); if (h) return h; }   // Msg 32: the Pāḷi words (Hifihe): the voice chosen in Set
      const vs = voicesFor(base); if (!vs.length) return readerVoice();
      const ex = l.includes('-') ? vs.filter(v => vLang(v) === l) : [];
      return ex[0] || bestVoice(base) || readerVoice();
    }
    let vocabOf = { id: null, set: null };
    function raVocab() {                    // the Pāḷi words of the open section (T.words[].roman and T.sentences[].pali), once per text
      if (vocabOf.id !== T.id) vocabOf = { id: T.id, set: new Set([].concat((T.words || []).map(w => w.roman || ''), (T.sentences || []).map(x => x.pali || '')).join(' ')
        .normalize('NFC').toLowerCase().split(/[^a-zāīūṃṁṅñṭḍṇḷ]+/).filter(x => x.length > 1)) };
      return vocabOf.set;
    }
    /* Msg 33: who reads the Pāḷi words where Set offers the choice: 'hifihe' | 'own' (default: PaliSpeech.PALI_CHOICE) */
    /* Msg 37: 'enin' = the Indian English voice reads the Pāḷi words (Set, only where the device has an en-IN voice; without
       one the stored choice falls back to the default) */
    function paliBy() { const P = window.PaliSpeech, c = (P && P.PALI_CHOICE) || {}, st = (S.paliBy || {})[S.lang];
      if (st === 'enin' && S.lang !== 'en' && S.lang !== 'hi' && enINVoice()) return 'enin';
      return c[bcp(S.lang)] ? ((st && st !== 'enin' ? st : '') || c[bcp(S.lang)]) : null; }
    const paliHindi = () => { const b = paliBy(); return b === 'hifihe' ? true : b === 'own' ? false : undefined; };
    // the speed of one part: the Pāḷi words read by Hifihe (lang 'hi' in a text of another language) times S.paliRate
    /* Msg 35 (Jansen, 25 Dec 2026: "regardless of which I clicked - 0.8, 0.9 - 1.2, the speed was always the same"): a
       Windows voice of the device (Microsoft An, David, Zira ...: local, not "Online") gets the speed from the browser as a
       whole Windows step, 10·log10(rate): Chrome cuts it toward zero, so 0.8 to 1.2 were all step 0 (measured with Microsoft
       An, the only Vietnamese voice of Chrome on Windows: 5349 ms at every speed); Edge rounds it (0.9 and 1.1 = 1.0). One
       step is about 11.6 % (build/review/msg35/vi-speech.md). Such a voice gets the nearest whole step, placed so that both
       browsers take it: 0.8 -> 0.596 (measured 1.25 times as long), 0.9 -> 0.75, 1.1 -> 1.334, 1.2 -> 1.679 (0.81 times). */
    const winRate = (r, v) => {
      if (!v || v.localService === false || !/^Microsoft /.test(v.name || '') || /Online|Natural/i.test(v.name || '')) return r;
      const k = Math.max(-10, Math.min(10, Math.round(Math.log(r) / Math.log(1.116))));
      return k ? Math.pow(10, (k + (k > 0 ? 0.25 : -0.25)) / 10) : 1;
    };
    // Msg 37: in the Pāḷi mode every part is Pāḷi (pt.pali), so "Speed of Pāḷi words" applies to all of it
    const partRate = (pt, v) => winRate((S.rate || 1) * (pt && ((pt.lang === 'hi' && S.lang !== 'hi') || pt.pali) ? (S.paliRate || 1) : 1), v);
    function raPlan(t, pali) {                                       // [{text, lang}]; without palispeech.js: the piece as it is
      const P = window.PaliSpeech, enin = paliRoute() === 'enin', pbEnin = !enin && paliBy() === 'enin';   // Msg 37
      if (P && typeof P.plan === 'function') {
        try {
          const o = { lang: bcp((pali ? paliLang() : S.lang) || S.lang), pali: !!pali, vocab: raVocab(), viTerms: S.viTerms || 'namtong', hindi: paliHindi() };
          if (hiBad(hindiVoice())) o.hindi = false;                    // Msg 37 (chrome-hindi): the Hindi voice failed and the device has no other
          if (enin) { o.lang = 'en'; if (EN_IN_SPELL === 'respell') o.route = 'respell'; else if (EN_IN_SPELL === 'rom') o.route = 'off'; else o.hindi = true; }
          const clips = !enin && !pbEnin && clipsOn();                // Msg 37: pre-made Pāḷi audio (no Hindi voice / test flag)
          if (clips || pbEnin) { o.hindiStyle = 'roman'; o.route = 'hindi'; }
          let r = P.plan(t, o);
          // Msg 37 ("Pāḷi read by" Indian English voice): each Pāḷi run as written -> the English respelling -> one en-IN part
          if (pbEnin && Array.isArray(r)) r = r.flatMap(x => {
            if (!x || x.lang !== 'hi') return [x];
            const e = P.plan(String(x.text), { lang: 'en', pali: true, vocab: o.vocab, route: 'respell' }).map(y => String(y.text)).filter(y => y.trim());
            return e.length ? [{ text: e.join(' '), lang: 'en-IN', pin: true }] : [];
          });
          if (clips && Array.isArray(r)) r = clipParts(r, o);
          // Msg 32: an empty plan means "nothing to say" (only punctuation): never fall back to the raw piece (")." was read as "dot")
          if (Array.isArray(r)) {
            let out = r.filter(x => x && String(x.text || '').trim()).map(x => x.clip ? { text: String(x.text), lang: x.lang || null, clip: x.clip } : x.pin ? { text: String(x.text), lang: x.lang, pali: true } : { text: String(x.text), lang: x.lang || null });
            if (enin && out.length > 1) out = [{ text: out.map(x => x.text).join(' '), lang: 'en' }];   // Msg 37: one voice, one utterance
            if (pali) out.forEach(x => { x.pali = true; });
            return out;
          }
        } catch (e) {}
      }
      return [{ text: t, lang: null, pali: !!pali }];
    }
    function bestVoice(c) {          // the device's own region first (vi-VN on a Vietnamese phone), then the better (online, natural) voices
      const vs = voicesFor(c); if (!vs.length) return null;
      const dev = (navigator.languages && navigator.languages.length ? Array.from(navigator.languages) : [navigator.language || '']).map(x => String(x).toLowerCase()).find(x => x.split('-')[0] === bcp(c)) || '';
      const reg = dev.includes('-') ? vs.filter(v => vLang(v) === dev) : [], pool = reg.length ? reg : vs;
      const good = v => /natural|neural|online|enhanced|premium|wavenet/i.test(v.name || '') ? 3 : /google/i.test(v.name || '') ? 2 : v.localService === false ? 1 : 0;
      return pool.slice().sort((a, b) => good(b) - good(a) || (b.default === true) - (a.default === true))[0];
    }
    const mmPlain = w => (w.fill && w.fill.by === 'ai' ? w.fill.s || '' : '') + mmMain(w) + (w.fill && w.fill.by === 'tail' ? w.fill.e || '' : '');
    const raClean = t => String(t || '').replace(/ ¶ /g, '. ').replace(/\[AI:\s*/g, '').replace(/[*[\]{}※‥]/g, '').replace(/\s+/g, ' ').trim();
    /* s: one sentence piece of this page (groupPage). Burmese: the book's meanings of the words on this page. A translated
       sentence that runs over a page break is read whole on the page where it BEGINS; on the next page only when the
       reading starts there (start = true for the first piece of the page). */
    function raSent(s, start) {
      if (S.lang === 'mm') return s.words.filter(w => !isAlt(w) && !w.drop && (w.mm || w.fill)).map(mmPlain).join(' ');
      const all = sentWords(s.id); if (s.words[0].i !== all[0].i && !start) return '';
      const st = T.sentences[s.id], r = trOf(T, 's', st.id, st.en);
      return r.fb ? '' : r.t;                                        // a grey fallback is never read
    }
    function raNote(x) {
      const n = (x.w && x.w.n) || {};
      if (S.lang === 'mm') return x.kind === 'long' ? unbrace(x.f.mm) : x.kind === 'more' ? n.more : x.kind === 'author' ? n.author : x.kind === 'remark' ? remarkOf(x.w) : '';
      if (x.kind === 'long') return fEn(T, x.f);
      if (x.kind === 'remark') return trRemark(x.w, S.lang === 'en' && x.w.en ? x.w.en : (TRL(T, S.lang).w || {})[x.w.i]);
      if (x.kind === 'more') return mEn(T, x.w);
      if (x.kind === 'author') return aEn(T, x.w) || (n.more ? '' : mEn(T, x.w));
      return '';
    }
    /* Msg 37, the Pāḷi mode: the Pāḷi line of the sentence (T.sentences[].pali; else the Pāḷi words of the nissaya), read
       whole on the page where the sentence begins, like the translation */
    function raPali(s, start) {
      const all = sentWords(s.id); if (all.length && s.words[0].i !== all[0].i && !start) return '';
      const st = T.sentences[s.id];
      return (st && st.pali) || (all.length ? all : s.words).filter(w => !isAlt(w) && !w.drop && w.roman).map(w => w.roman).join(' ');
    }
    function raItems(start) {                                        // what this page reads, in reading order
      if (S.mode !== 'reader') return [];
      if (RA.what === 'pali') {                                      // Msg 37: the Pāḷi itself, no notes, in any text language
        const { paras } = groupPage(), out = [];
        paras.forEach(p => p.sents.forEach((s, j) => { const t = raClean(raPali(s, start && p === paras[0] && j === 0)); if (t) out.push({ s: s.id, ws: s.words.map(w => w.i), t, pali: true }); }));
        return out;
      }
      if (S.lang === 'none') return [];
      const { pageNo, paras } = groupPage(), out = [];
      const notes = xs => { if (RA.notes) xs.forEach(x => { const t = raClean(raNote(x)); if (t) out.push({ n: x.k, t }); }); };
      notes(pageNotes(pageNo));
      paras.forEach(p => {
        p.sents.forEach((s, j) => { const t = raClean(raSent(s, start && p === paras[0] && j === 0)); if (t) out.push({ s: s.id, ws: s.words.map(w => w.i), t }); });
        const xs = []; p.sents.forEach(s => s.words.forEach(w => notesOf(w).forEach(x => xs.push(x)))); notes(xs);
      });
      notes(freeNotes(pageNo));
      return out;
    }
    const MAXU = 220;                                                // long pieces are cut at full stops (then commas): Chrome stops a long utterance
    function raSplit(t) {
      const join = (bits, max) => bits.reduce((a, x) => { x = x.trim(); if (!x) return a; if (a.length && (a[a.length - 1] + ' ' + x).length <= max) a[a.length - 1] += ' ' + x; else a.push(x); return a; }, []);
      if (t.length <= MAXU) return [t];
      return join(t.match(/[^.!?;:।။]+[.!?;:।။]*["”’)»]*\s*/g) || [t], MAXU).flatMap(x => x.length <= 320 ? [x] : join(x.match(/[^,၊、，]+[,၊、，]*\s*/g) || [x], MAXU));
    }
    /* Msg 33 (Jansen: long pauses between gatamalaṃ and vande, saṃvaṇṇanāyaṃ and ratanattayapaṇāmakiriyā): the whole piece is
       planned first, so the Pāḷi words of one run stay ONE utterance of one voice; only a part longer than MAXU (zero-width
       spaces not counted) is cut, at full stops, then commas. Until Msg 32 the piece was cut first (also at ; and :), and a
       Pāḷi run that crossed a cut became two Hindi utterances with about 1.2 s of silence between them. */
    // a cut part never starts with punctuation ("etc., de ceux" gave ", de ceux") and is never punctuation only
    const raCut = t => raSplit(t).map(x => x.replace(/^[\s\p{P}\p{S}]+/u, '')).filter(x => /[\p{L}\p{N}]/u.test(x));
    function raParts(t, pali) {
      return raPlan(t, pali).flatMap(p => p.clip || String(p.text).replace(/\u200b/g, '').length <= MAXU ? [p] : raCut(p.text).map(x => ({ text: x, lang: p.lang, pali: p.pali })));
    }
    const raKey = x => x.s != null ? 's' + x.s : 'n' + x.n;
    function raSpeak() {
      if (!RA.on || RA.paused) return;
      if (RA.i >= RA.items.length) return raPageDone();
      if (S.trim) return raSpeakChain();                             // Msg 35: "Shorter pauses" on (default)
      const parts = raParts(RA.items[RA.i].t, RA.items[RA.i].pali), gen = ++RA.gen;
      raMark(true); raPaint();
      if (!parts.length) { RA.i++; return raSpeak(); }               // Msg 32: a piece of punctuation only says nothing
      /* Msg 32 (Jansen: too long a pause between the English voice and Hifihe): all parts of the piece are given to the
         voices at once; speechSynthesis plays them one after the other without waiting for our onend -> speak() round
         trip. Measured in Edge (build/speech/pause_probe.py, build/review/msg31/speech_fixes.md): the gap between two
         parts fell from about 300 ms to about 150 ms. The next piece still starts at the end of the last part. */
      const next = () => { if (RA.on && !RA.paused && gen === RA.gen) { RA.i++; raSpeak(); } };
      parts.forEach((pt, j) => {
        const u = new window.SpeechSynthesisUtterance(pt.text), v = partVoice(pt.lang), last = j === parts.length - 1;
        u.lang = v ? v.lang : bcp(S.lang); if (v) u.voice = v; u.rate = partRate(pt, v);
        u.onend = () => { if (last) next(); };
        u.onerror = e => { if (last && !/interrupted|cancel/.test((e && e.error) || '')) next(); };
        RA.utt = u; raSay(u, RA.i);                                  // Msg 37: through the watchdog
      });
    }
    /* Msg 35, Set "Shorter pauses between languages" (on by default; Jansen: "I am still hearing them long"). Measured in Edge
       with the sound recorded (build/review/msg35/speech-pauses/, probe.py + analyze.py), the pauses came from:
       - the voices' own silence at the end of every utterance: Ava 300-350 ms, Hoài My about 830 ms, the Hindi voice about
         1100 ms (the service adds it; no ending of the text changes it);
       - Edge fetching an utterance that was not queued: 300-1100 ms (Vietnamese slowest), after a cancel() 450-750 ms;
       - our own wait after the last Pāḷi word before cutting the Hindi voice (Msg 33: 410 ms per syllable + 100).
       So: (1) the parts are queued ahead ACROSS sentences and notes (up to the end of the next item), so Edge has the next
       sentence before this one ends; (2) a Hifihe part followed by another voice, also at the end of a sentence, is cut
       after its last word with a shorter, measured wait (CUT); after the cut the queue goes on; (3) the highlight moves when
       an item's first part starts (onstart; onend of the item's last part when a browser fires no onstart).
       Only Microsoft online voices are cut (their boundary events come with the sound). */
    /* the wait after the last word's boundary event: per written syllable + per consonant cluster (virama) of the last
       piece (between zero-width spaces) + add, divided by the speed. Measured on 640 utterances (edge-tts, the service Edge
       uses) and 90 in Edge (speech-pauses/rule.py): every word ended at least 60 ms before the cut. Madhur waits on
       average 176 ms longer than its word lasts (Msg 33: 360). Swara needs more (Msg 33's rule was 120 ms too short for
       "sā", "taṃ"); any other Hindi voice gets Swara's rule. */
    const CUT = { madhur: { per: 190, gem: 60, add: 290 }, other: { per: 200, gem: 40, add: 490 } };
    /* Msg 37 (agent voices; Jansen: Vietnamese DN 0.1 on a freshly opened page, the first two or three Pāḷi words were not
       heard and the Vietnamese voice went on; from the 3rd or 4th on they were). The cut above is timed from the word
       boundary EVENT, but the Hindi voice's sound comes later than its event: recorded in Edge on a cold page
       (build/review/msg37/voices/coldstart/, cold_rec.py + rec_analyze.py) about 250-300 ms later on this PC, so the cut fell
       at the end of the first Pāḷi word's sound; on a slower PC or connection the first, still cold utterances lag more and
       the cut stops them before they are heard. So the first HIW_N Hindi parts after the page opens, and after HIW_IDLE ms
       without the Hindi voice, are not cut: they end by themselves (about 1.1 s more silence each), as with the Set switch
       "Shorter pauses between languages" off. */
    const HIW = { n: 0, at: 0 }, HIW_N = 3, HIW_IDLE = 60000;
    const hiWarm = () => HIW.n >= HIW_N && Date.now() - HIW.at < HIW_IDLE;
    const sylHi = w => { const c = Array.from(w.replace(/\u093C/g, '')); let n = 0;
      c.forEach((ch, k) => { if (/[\u0905-\u0914]/.test(ch) || (/[\u0915-\u0939\u0958-\u095F]/.test(ch) && c[k + 1] !== '\u094D')) n++; });
      return Math.max(1, n); };
    /* Msg 37 (Jansen's decision 6A): neighbouring sentences (and notes) read by the same voice at the same speed become ONE
       utterance while it stays within MAXU letters (Chrome stops a long utterance), so the pause between them is the voice's
       own sentence pause instead of its end silence + the start of the next utterance (speech-pauses.md: Ava 765 ms, Hoài My
       1,380 ms between sentences). A missing sentence end is added (". ", "। ", "။ ", "。"). The highlight follows the word
       boundary events inside the joined utterance (offs: where each item begins); without them it moves at the next utterance. */
    const SENT_END = /[.!?…।॥။。？！]["”’)»]*$/;
    const sepFor = (t, lang) => SENT_END.test(t.trim()) ? ' ' : /^hi|^mr/.test(lang || '') || /[\u0900-\u097F]$/.test(t.trim()) ? '। ' :
      /^(my|mm)/.test(lang || '') ? '။ ' : /^ja/.test(lang || '') ? '。' : '. ';
    function raSpeakChain() {
      const gen = ++RA.gen, items = RA.items, raw = [];
      const from = RA.from && RA.from.i === RA.i ? RA.from.j : 0; RA.from = null;   // Msg 37 (chrome-hindi): go on from part j of the first item
      for (let i = RA.i; i < items.length; i++) raParts(items[i].t, items[i].pali).forEach((p, j, a) => { if (i > RA.i || j >= from) raw.push({ text: p.text, lang: p.lang, pali: p.pali, clip: p.clip, i, j, iEnd: i, first: j === 0, last: j === a.length - 1, offs: [[0, i]] }); });
      if (!raw.length) { RA.i = items.length; return raPageDone(); }   // punctuation only: nothing to say
      const live = () => RA.on && !RA.paused && gen === RA.gen && RA.items === items;
      const show = i => { if (RA.i === i && RA.shownI === gen + ':' + i) return; RA.i = i; RA.shownI = gen + ':' + i; raMark(true); raPaint(); };
      const flat = [], vs = [];
      raw.forEach(p => {                                             // Msg 37: join the neighbours of one voice
        const v = partVoice(p.lang), q = flat[flat.length - 1], qv = vs[vs.length - 1];
        if (q && q.last && p.first && p.i === q.iEnd + 1 && q.lang === p.lang && qv === v && partRate(q, qv) === partRate(p, v) && !q.clip && !p.clip) {
          const sep = sepFor(q.text, p.lang), joined = q.text.replace(/\s+$/, '') + sep + p.text;
          if (joined.replace(/\u200b/g, '').length <= MAXU) {
            q.offs.push([q.text.replace(/\s+$/, '').length + sep.length, p.i]); q.text = joined; q.iEnd = p.iEnd; q.last = p.last; return;
          }
        }
        flat.push(p); vs.push(v);
      });
      RA.merged = flat.filter(p => p.offs.length > 1).length;        // for the tests
      const cutAt = k => flat[k].lang === 'hi' && k + 1 < flat.length && (flat[k + 1].lang !== 'hi' || !!flat[k + 1].clip) && !!vs[k] && /Online|Natural/i.test(vs[k].name || '') && hiWarm();
      let queued = 0;                                               // flat[0 .. queued-1] are with speechSynthesis
      const more = k => {                                            // after part k (the end of the queued chunk): the next chunk
        if (!live() || queued !== k + 1 || queued >= flat.length) return;
        const from = queued, lim = flat[from].iEnd + 1; let to = from;
        // Msg 37: a Pāḷi clip is a chunk of its own (an audio element, not speechSynthesis)
        if (!flat[from].clip) while (to < flat.length - 1 && !cutAt(to) && !(flat[to].last && flat[to].iEnd >= lim) && !flat[to + 1].clip) to++;
        queued = to + 1;
        for (let m = from; m <= to; m++) say(m, m === to);
        if (queued < flat.length && flat[queued].clip && window.PaliClips) window.PaliClips.prefetch(flat[queued].clip);
      };
      const sayClip = k => {                                        // Msg 37: the pre-made clip; the live voice if it fails
        const p = flat[k]; let done = false;
        const fin = () => {
          if (done || !live()) return; done = true;
          if (k === flat.length - 1) { RA.i = items.length; return raPageDone(); }
          if (p.last) show(flat[k + 1].i);
          more(k);
        };
        RA.utt = null;
        window.PaliClips.play(p.clip, { rate: (S.rate || 1) * (S.paliRate || 1), onstart: () => { if (live() && p.first) show(p.i); }, onend: fin,
          onfail: () => { if (!done && live()) { done = true; say(k, true, true); } } });
      };
      const say = (k, end, noClip) => {
        if (flat[k].clip && !noClip && window.PaliClips) return sayClip(k);
        const p = flat[k], v = vs[k], u = new window.SpeechSynthesisUtterance(p.text), cut = end && cutAt(k);
        u.lang = v ? v.lang : bcp(S.lang); if (v) u.voice = v; u.rate = partRate(p, v);
        let done = false, timer = 0, t0 = 0;
        const fin = () => {                                          // this part has ended or was cut
          if (done || !live()) return; done = true; clearTimeout(timer);
          if (k === flat.length - 1) { RA.i = items.length; return raPageDone(); }
          if (p.last) show(flat[k + 1].i);
          if (end) more(k);
        };
        u.onstart = () => { t0 = Date.now(); if (p.lang === 'hi') { const t = Date.now(); if (t - HIW.at >= HIW_IDLE) HIW.n = 0; HIW.n++; HIW.at = t; }   // Msg 37: warm-up count
          if (!live()) return; if (p.first) show(p.i); if (end && !cut && !(flat[k + 1] && flat[k + 1].clip)) more(k); };   // queue ahead (not a clip: it would play at once)
        if (cut || p.offs.length > 1) u.onboundary = e => {
          if (!live() || (e.name && e.name !== 'word')) return;
          const i = e.charIndex || 0;
          if (p.offs.length > 1) { let it = p.offs[0][1]; p.offs.forEach(o => { if (o[0] <= i) it = o[1]; }); if (it !== p.i || p.first) show(it); }
          if (!cut) return;
          const L = e.charLength || (p.text.slice(i).match(/^[^\s\u200b]+/) || [''])[0].length;
          if (/[\p{L}\p{N}]/u.test(p.text.slice(i + L))) return;    // not the last word yet
          const w = p.text.substr(i, L), c = /Madhur|मधुर/i.test(v.name || '') ? CUT.madhur : CUT.other;
          const ms = (c.per * sylHi(w) + c.gem * (w.match(/\u094D/g) || []).length + c.add) / (u.rate || 1);
          clearTimeout(timer);
          timer = setTimeout(() => { if (done || !live()) return; try { window.speechSynthesis.cancel(); } catch (x) {} fin(); }, ms);
        };
        // Msg 37 (chrome-hindi): a Hindi part of Chrome's network voice that ends under HI_SILENT ms after its start was not heard (see hiSilent)
        u.onend = () => { if (p.lang === 'hi' && netHi(v) && !cut && !done && live() && t0 && Date.now() - t0 < HI_SILENT && /\p{L}/u.test(p.text)) { done = true; return hiSilent(p, v, items); } fin(); };
        u.onerror = e => { if (!/interrupted|cancel/.test((e && e.error) || '')) fin(); };
        RA.utt = u; raSay(u, p.i);                                   // Msg 37: through the watchdog
      };
      show(flat[0].i); more(-1);
    }
    /* Msg 37 (chrome-hindi): Chrome ends a Hindi utterance at once (0-10 ms after its start) and without sound when it cannot
       use the Hindi voice (measured: build/review/msg37/chrome-hindi.md), and the reader's voice went on as if the Pāḷi
       words were not there; a real part of the network voice "Google हिन्दी" lasts at least about 1 s (its own audio file;
       measured 1,048-3,412 ms). Only that voice is watched (a local voice, Edge's online voices: as before). Such a part is
       said again once after HI_RETRY ms, from this part on; if it ends at once again,
       this Hindi voice is avoided for HI_AVOID ms (another Hindi voice of the device, else the reader's own voice reads the
       Pāḷi) and the sentence is read again from its start. */
    const HI_SILENT = 120, HI_RETRY = 700, HI_AVOID = 60000;
    function hiSilent(p, v, items) {
      const again = RA.hiRetry && RA.hiRetry.i === p.i && RA.hiRetry.j === p.j && RA.hiRetry.t === p.text && Date.now() - RA.hiRetry.at < 30000;
      raCancel(); RA.i = Math.min(p.i, RA.items.length);
      if (again) { RA.hiRetry = null; hiFail(v, HI_AVOID); raSpeak(); return; }
      RA.hiRetry = { i: p.i, j: p.j, t: p.text, at: Date.now() }; RA.from = { i: p.i, j: p.j || 0 };
      setTimeout(() => { if (RA.on && !RA.paused && RA.items === items && RA.from) raSpeak(); }, HI_RETRY);
    }
    function raCancel() { RA.gen++; RA.utt = null; if (TTS()) try { window.speechSynthesis.cancel(); } catch (e) {} if (window.PaliClips) try { window.PaliClips.stop(); } catch (e) {} }
    function raWhenReady(fn, tries = 0) {                            // the part's translation file may still be loading
      const need = isAI() && T.tr && (T.langs || []).includes(S.lang) && !(((window.NISSAYA_TR || {})[T.id] || {})[S.lang]);
      if (!need || tries > 60) return fn();
      setTimeout(() => raWhenReady(fn, tries + 1), 150);
    }
    /* can this page be read aloud on this device? (Msg 26: if not, the controls are grey and say why) */
    // Msg 37: the Pāḷi mode needs only a voice for the Pāḷi (paliLang), not a translation
    const raCan = () => S.mode === 'reader' && (RA.what === 'pali' ? !!paliLang() : S.lang !== 'none' && has(T, S.lang) && voicesFor(S.lang).length > 0);
    function raWhy() {
      if (RA.what === 'pali') return RA_NOVOICE.replace('{1}', 'Pāḷi');   // Msg 37
      if (S.lang === 'none') return 'Choose a text language to hear the translation read aloud.';
      if (!has(T, S.lang)) return 'This text is not translated into {1} yet, so it cannot be read aloud.'.replace('{1}', langName(S.lang));
      return RA_NOVOICE.replace('{1}', langName(S.lang));
    }
    /* Msg 37 (decision 5A, Jansen: "yes while reading, with a Set switch to turn it off"): the screen stays on while the
       speaker reads (Screen Wake Lock API): asked when the reading starts or resumes, released on pause, stop and the end,
       asked again when the page becomes visible while the reading goes on (the browser releases it when the tab is hidden).
       Browsers without it: nothing happens. Set: S.wake (default on). */
    function wakeSync() {
      const WL = RA.wl || (RA.wl = { lock: null, asking: false });   // on RA: raPaint may run before this line is reached
      const want = RA.on && !RA.paused && S.wake !== false && document.visibilityState !== 'hidden', wl = navigator.wakeLock;
      if (!want) { const l = WL.lock; WL.lock = null; if (l) try { const r = l.release(); if (r && r.catch) r.catch(() => {}); } catch (e) {} return; }
      if (WL.lock || WL.asking || !wl || typeof wl.request !== 'function') return;
      WL.asking = true;
      let pr; try { pr = wl.request('screen'); } catch (e) { WL.asking = false; return; }
      Promise.resolve(pr).then(l => {
        WL.asking = false; if (!l) return; WL.lock = l;
        try { if (l.addEventListener) l.addEventListener('release', () => { if (WL.lock === l) WL.lock = null; }); } catch (e) {}
        wakeSync();                                                  // stopped in the meantime: released at once
      }, () => { WL.asking = false; });
    }
    document.addEventListener('visibilitychange', wakeSync);
    function raStart() {
      if (!raCan()) return;
      raStop(true);
      Object.assign(RA, { on: true, paused: false, text: S.text, page: S.page, lang: S.lang, items: [], i: 0, started: true, from: null, hiRetry: null });   // from, hiRetry: Msg 37 (chrome-hindi)
      // Msg 37: pre-made Pāḷi audio where wanted (no Hindi voice, or the test flag): this part's page index first (at most
      // 1.5 s; without it the reading is as before), audio unlocked by this tap (iPhone)
      // (the wait only with the test flag; without a Hindi voice raPaint has asked for the index already)
      let clipsReady = null;
      if (clipsWanted()) {
        if (window.PaliClips) { window.PaliClips.unlock(); Object.assign(window.PaliClips, { textId: T.id, page: T.pages[S.page] }); }
        const pr = clipsPrep().then(() => { if (window.PaliClips) Object.assign(window.PaliClips, { textId: T.id, page: T.pages[S.page] }); });
        if (CLIPS.flag) clipsReady = Promise.race([pr, new Promise(r => setTimeout(r, 1500))]);
      }
      raPaint();
      (clipsReady ? fn => clipsReady.then(() => raWhenReady(fn)) : raWhenReady)(() => {
        if (!RA.on || RA.text !== S.text || RA.page !== S.page) return;
        RA.items = raItems(true); RA.i = 0;
        if (!RA.items.length) return raPageDone();                   // nothing to read on this page: "page" stops, "all" turns on
        raSpeak();
      });
    }
    function raStop(quiet) {
      RA.on = false; RA.paused = false; RA.items = []; RA.i = 0; raCancel(); wakeSync();
      document.querySelectorAll('.ra-now').forEach(e => e.classList.remove('ra-now'));
      if (!quiet) raPaint();
    }
    function raToggle() {
      if (!RA.on) return raStart();
      if (RA.paused) { RA.paused = false; raSpeak(); }               // Resume: the same sentence again, from its start
      else { RA.paused = true; raCancel(); raPaint(); }
    }
    function raNextPart() {                                          // the next part of the same printed book (vagga), same layer
      for (const pi of SHELF) for (const b of pi.books) for (const v of b.vaggas) {
        const ids = v.suttas.flatMap(s => s.parts).map(p => p.id).filter(id => id && TEXTS[id] && TEXTS[id].layer === T.layer);
        const k = ids.indexOf(S.text); if (k >= 0) return ids[k + 1] || null;
      }
      return null;
    }
    function raPageDone() {
      if (!RA.on) return;
      if (RA.mode !== 'all') return raStop();
      let text = S.text, page = S.page + 1;
      if (page >= T.pages.length) {
        text = raNextPart(); page = 0;
        if (!text) return raStop();
        if (RA.what !== 'pali' && !has(TEXTS[text], S.lang)) { raStop(); toast('Reading stopped: the next part is not translated into {1} yet.'.replace('{1}', langName(S.lang))); return; }
      }
      RA.text = text; RA.page = page; RA.items = []; RA.i = 0; RA.started = false;   // set first: renderReader stops a reading whose page was turned by hand
      if (text !== S.text) { S.text = text; T = TEXTS[text]; S.paraSet = {}; }
      S.page = page; if (S.scope === 'paragraph') S.sel = firstParaOnPage();
      save(); hidePopup(); render();
      const sc = $('scroll'); if (sc) sc.scrollTop = 0;
      raWhenReady(() => {
        if (!RA.on || RA.text !== S.text || RA.page !== S.page) return;
        RA.items = raItems(); RA.i = 0;
        if (!RA.items.length) { setTimeout(raPageDone, 250); return; }
        raSpeak();
      });
    }
    /* Msg 37: the dropdown beside the speaker: Notes (the translation; the checkbox beside it ticks the notes) | Pāḷi (the
       Pāḷi itself; the checkbox is hidden). During a reading it goes on from the same sentence in the other mode. */
    function raSetWhat(w) {
      RA.what = w === 'pali' ? 'pali' : 'notes'; localStorage.setItem(RAK + '-what', RA.what);
      const was = RA.on && !RA.paused;
      raMount();                                                     // the grey state and its reason follow the mode
      if (RA.on && RA.items.length) {
        const old = RA.items, nw = raItems(RA.started), pos = new Map(nw.map((x, j) => [raKey(x), j]));
        let k = -1; for (let j = RA.i; j < old.length && k < 0; j++) if (pos.has(raKey(old[j]))) k = pos.get(raKey(old[j]));
        RA.items = nw; RA.i = k < 0 ? nw.length : k;
        if (was) { raCancel(); raSpeak(); }
      }
      raPaint();
    }
    function raSetMode(m) { RA.mode = m === 'all' ? 'all' : 'page'; localStorage.setItem(RAK + '-mode', RA.mode); raPaint(); }
    function raSetNotes(on) {
      RA.notes = !!on; localStorage.setItem(RAK + '-notes', on ? '1' : '0');
      if (RA.on && RA.items.length) {
        const old = RA.items, cur = old[RA.i], nw = raItems(RA.started), pos = new Map(nw.map((x, j) => [raKey(x), j]));
        let k = -1; for (let j = RA.i; j < old.length && k < 0; j++) if (pos.has(raKey(old[j]))) k = pos.get(raKey(old[j]));
        RA.items = nw; RA.i = k < 0 ? nw.length : k;
        // the item being read stays: it simply goes on (Msg 35: with "Shorter pauses" the next items are already queued, so
        // the queue is given again from this item's start)
        if (cur && pos.has(raKey(cur)) && !(S.trim && !RA.paused)) { raPaint(); return; }
        if (!RA.paused) { raCancel(); raSpeak(); return; }           // a note that is now off was being read: on to the next item
        raMark(false);
      }
      raPaint();
    }
    function raMark(scroll) {
      const tx = $('text'); if (!tx) return;
      tx.querySelectorAll('.ra-now').forEach(e => e.classList.remove('ra-now'));
      const it = RA.on ? RA.items[RA.i] : null; if (!it) return;
      let els = it.n != null ? Array.from(tx.querySelectorAll('li[data-fnr="' + it.n + '"]')) : Array.from(tx.querySelectorAll('.ts1[data-rs="' + it.s + '"]'));   // Msg 24: every page now shows the whole sentence
      if (!els.length && it.ws) els = it.ws.map(i => tx.querySelector('.w[data-i="' + i + '"]')).filter(Boolean);
      els.forEach(e => e.classList.add('ra-now'));
      if (scroll && els[0]) {                                         // keep it in view (below the sticky bar on a phone)
        const el = els[0]; let p = el.parentElement;
        while (p && p !== document.body && !(/(auto|scroll)/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight)) p = p.parentElement;
        const box = p && p !== document.body ? p.getBoundingClientRect() : { top: 0, bottom: window.innerHeight }, r = el.getBoundingClientRect();
        if (r.top < box.top + (narrow() ? 64 : 8) || r.bottom > box.bottom - 8) scrollInto(el, null, true);
      }
    }
    const RA_I = {
      spk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 9.4h3.6L12 5.5v13l-4.9-3.9H3.5z" fill="currentColor"/><path d="M15.6 9.2a3.9 3.9 0 0 1 0 5.6"/><path d="M18.3 6.6a7.6 7.6 0 0 1 0 10.8"/></svg>',
      pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4.2" height="14" rx="1.2" fill="currentColor"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.2" fill="currentColor"/></svg>',
      play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 5.2v13.6L19 12z" fill="currentColor"/></svg>',
      stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="1.6" fill="currentColor"/></svg>' };
    const uiS = (k, en) => (((window.NISSAYA_UI || {}).s || {})[k]) || en;   // a word straight from the interface pack
    function raHtml() {
      return '<div class="ra ' + (narrow() ? 'ra-bar' : 'ra-desk') + '" data-ra role="group" aria-label="Read aloud">' +
        '<button type="button" class="ra-go" data-ra-act="toggle"></button>' +
        '<button type="button" class="ra-stop" data-ra-act="stop" title="Stop reading" aria-label="Stop reading" hidden>' + RA_I.stop + '</button>' +
        // Msg 37: the dropdown Notes | Pāḷi; the notes checkbox stands beside it only with Notes
        '<select class="ra-what" data-ra-act="what" title="What to read aloud: the translation with its notes, or the Pāḷi" aria-label="What to read aloud: the translation with its notes, or the Pāḷi">' +
        '<option value="notes">Notes</option><option value="pali">Pāḷi</option></select>' +
        '<label class="ra-chk" title="Also read the notes"><input type="checkbox" data-ra-act="notes" aria-label="Also read the notes"></label>' +
        '<button type="button" class="ra-sw" role="switch" aria-checked="false" data-ra-act="mode" aria-label="Read on to the end of the book" title="page: read this page · all: turn the pages and read on to the end of the book">' +
        '<span class="ra-sw-t notr" aria-hidden="true"><span class="ra-p">' + esc(uiS('page (read aloud switch)', 'page')) + '</span><span class="ra-a">' + esc(uiS('all (read aloud switch)', 'all')) + '</span></span><i class="ra-knob" aria-hidden="true"></i></button>' +
        '<span class="ra-n"></span></div>';
    }
    function raPaint() {
      // Msg 37: a device without a Hindi voice gets this part's Pāḷi page index ready in the background (no wait at the start)
      try { if (TTS() && allVoices().length && clipsWanted() && T && !(window.PaliClips && window.PaliClips.manifests[T.id] !== undefined)) clipsPrep(); } catch (e) {}
      document.querySelectorAll('[data-ra]').forEach(sp => {
        const off = sp.classList.contains('ra-off'), why = off ? raWhy() : '';
        const playing = RA.on && !RA.paused, word = playing ? 'Pause' : RA.on ? 'Resume' : 'Read aloud', go = sp.querySelector('.ra-go');
        if (go.dataset.w !== word) { go.dataset.w = word; go.innerHTML = (playing ? RA_I.pause : RA.on ? RA_I.play : RA_I.spk) + '<span class="ra-l">' + word + '</span>'; }
        go.title = off ? why : RA.on ? word : RA.what === 'pali' ? 'Read the Pāḷi aloud with your device’s voice' : 'Read the translation aloud with your device’s voice';
        sp.querySelectorAll('button, input').forEach(x => { if (off) x.setAttribute('aria-disabled', 'true'); else x.removeAttribute('aria-disabled'); });
        /* Msg 37 (Jansen, 25 Dec 2026): for a language most devices can get a voice for (VH_LANGS), the grey speaker stays a
           button: it opens the help (vhOpen), it does not start speech */
        const hp = off && raNoVoice() && raHelpable(); sp.classList.toggle('ra-help', hp);
        if (hp) { go.removeAttribute('aria-disabled'); go.setAttribute('aria-haspopup', 'dialog'); go.title = uiS(VH.title, VH.title).replace('{1}', uiS(langName(S.lang), langName(S.lang)).replace(/^Tiếng /, uiLang() === 'vi' ? 'tiếng ' : 'Tiếng ')); }   // translated here: mid-sentence "tiếng Việt" else go.removeAttribute('aria-haspopup');
        if (off) { sp.title = hp ? go.title : why; sp.querySelector('.ra-chk').title = why; sp.querySelector('.ra-sw').title = why; }
        else { sp.removeAttribute('title'); sp.querySelector('.ra-chk').title = 'Also read the notes'; sp.querySelector('.ra-sw').title = 'page: read this page · all: turn the pages and read on to the end of the book'; }
        sp.querySelector('.ra-stop').hidden = !RA.on;
        sp.querySelector('[data-ra-act="notes"]').checked = RA.notes;
        const wh = sp.querySelector('.ra-what'); if (wh && wh.value !== RA.what) wh.value = RA.what;   // Msg 37
        sp.querySelector('.ra-chk').hidden = RA.what === 'pali';
        const sw = sp.querySelector('.ra-sw'); sw.classList.toggle('on', RA.mode === 'all'); sw.setAttribute('aria-checked', RA.mode === 'all' ? 'true' : 'false');
        const n = RA.items.length, txt = RA.on && n ? Math.min(RA.i + 1, n) + ' / ' + n : '', c = sp.querySelector('.ra-n'); if (c.textContent !== txt) c.textContent = txt;
        sp.classList.toggle('playing', playing); sp.classList.toggle('paused', RA.on && RA.paused);
      });
      raFit(); wakeSync();
    }
    function raFit() {                                                // one row on a phone: smaller first, then the button shows only its icon
      const fit = () => document.querySelectorAll('.ra-bar').forEach(sp => {
        sp.classList.add('ra-fitting');                              // no transitions while measuring: the switch's padding would lag
        sp.classList.remove('ra-s1', 'ra-s1w', 'ra-s2');
        if (sp.scrollWidth > sp.clientWidth) sp.classList.add('ra-s1');
        // Msg 37: the Notes | Pāḷi menu is made narrower (no arrow, tighter gaps) before the button loses its word (Tamil at 390 px)
        if (sp.scrollWidth > sp.clientWidth) sp.classList.add('ra-s1w');
        if (sp.scrollWidth > sp.clientWidth) sp.classList.add('ra-s2');
        void sp.offsetWidth; sp.classList.remove('ra-fitting');
      });
      requestAnimationFrame(fit); clearTimeout(raFit.t); raFit.t = setTimeout(fit, 300);   // again once the translated words and fonts are in
    }
    function raMount() {
      const tx = $('text'); if (!tx) return;
      tx.querySelectorAll('[data-ra]').forEach(e => e.remove());
      const ok = raCan();                                            // Msg 26: shown in every case; grey when it cannot read
      RA.shown = ok; RA.wide = !narrow();
      if (!ok && RA.on) raStop(true);
      if (S.mode !== 'reader') return;
      const head = tx.querySelector('.page-head'); if (!head) return;
      const box = document.createElement('div'); box.innerHTML = raHtml(); const el = box.firstChild;
      if (!ok) el.classList.add('ra-off');
      /* Msg 39 (Jansen, 25 Dec 2026, "(5) B"): on a computer too the speaker stands at the top left of the Text view, in its
         own row right under the page head, as on a phone (Msg 23 to Msg 37 it stood at the right end of the page head) */
      head.after(el);
      raPaint();
    }
    document.addEventListener('click', e => {                        // Msg 26: grey controls do nothing but say why
      const g = e.target.closest && e.target.closest('[data-ra].ra-off'); if (!g || e.target.closest('.ra-what')) return;   // Msg 37: the dropdown always works
      e.preventDefault(); e.stopPropagation();
      if (raNoVoice() && raHelpable()) vhOpen(); else toast(raWhy());   // Msg 37: grey for want of a voice: how to get one
    }, true);
    /* Msg 37 (agent voices; Jansen's Vietnamese testers, 25 Dec 2026: "ok on Windows 11 but grey speaker", "Xiaomi -
       doesn't work"): a grey speaker that is grey for want of a voice opens a short help (vhOpen): the steps for THIS
       device (Windows without Edge: open the page in Edge, or add a Windows voice; Windows with Edge: be online, or add a
       Windows voice; Android: Speech Services by Google + voice data, with the Xiaomi way there; iPhone/iPad; Mac), and
       the voices the device reports, with "Copy the voice list" so testers can send it back.
       Why (build/review/msg37/voices.md): Chrome, Opera and Firefox on Windows list only the voices installed in Windows
       (Chrome reads HKLM\SOFTWARE\Microsoft\Speech_OneCore\Voices: tts_win.cc), and Windows has a Vietnamese voice only
       when it was added; Edge adds Microsoft's online voices. Chrome on Android lists only the languages of the phone's
       PREFERRED engine (TtsPlatformImpl.java: isLanguageAvailable(locale) > 0), so a Xiaomi engine without Vietnamese
       gives no Vietnamese voice. The help is translated here (uiS) and marked notr: the language name and menu names are
       put in by this code. Texts: build/i18n/add_msg37_voices.py. Tested by build/tests/voice_help_test.js. */
    const VH = {
      title: 'How to get a voice for {1}',
      intro: 'This device has no voice for {1}, so the speaker is grey. You can still read everything; only reading aloud needs a voice.',
      edgeH: 'Easiest: open this page in Microsoft Edge',
      edgeP: 'Microsoft Edge has free online voices for {1}.',
      edge1: 'Press “Copy the link” below.',
      edge2: 'Open Microsoft Edge (the blue and green wave icon on the taskbar or in the Start menu).',
      edge3: 'Click the address bar at the top, press Ctrl+V, then press Enter.',
      copyLink: 'Copy the link', linkOk: 'Link copied.',
      winH: 'Or install a voice in Windows (for Chrome, Firefox, Opera and other browsers)',
      win1: 'Press the Windows key and I together to open Settings.',
      win2: 'Click “Time & language”, then “Speech”.',
      win3: 'Under “Manage voices”, click “Add voices”.',
      win4: 'Type {1} in the search box, tick it and click “Add”.',
      win5: 'Wait until the voice is installed, then close the browser completely and open it again.',
      winNo: 'If Windows offers no voice for {1}, use Microsoft Edge.',
      eOnline: 'Microsoft Edge reads {1} with its free online voices, which need an internet connection.',
      eOnline1: 'Check that the computer is online, then reload this page (press F5).',
      eWinH: 'If the speaker is still grey: install a voice in Windows',
      and1: 'Open the phone’s Settings.',
      and2: 'Tap the search box at the top of Settings and type “text-to-speech”.',
      and3: 'Open “Text-to-speech output”.',
      and4: 'Tap “Preferred engine” and choose “Speech Services by Google”.',
      and5: 'Tap the gear icon next to “Speech Services by Google”, then “Install voice data”.',
      and6: 'Tap {1}, then the download icon next to a voice. Wait until it has finished.',
      and7: 'Close Chrome completely (swipe it away in the list of open apps), then open this page again.',
      and8: 'If “Speech Services by Google” is not in the list, install it from the Play Store, then start again at step 1.',
      xiH: 'Xiaomi, Redmi and POCO phones',
      xi1: 'These phones often use Xiaomi’s own speech engine, which has no voice for {1}. If the search in step 2 finds nothing:',
      xi2: 'Open Settings, then “Additional settings”, then “Languages & input”, then “Text-to-speech output”.',
      xi3: 'On some models it is under “Additional settings”, then “Accessibility”, then “Vision”, then “Text-to-speech output”.',
      xi4: 'Then go on with step 4 above.',
      ios1: 'Open the Settings app.',
      ios2: 'Tap “Accessibility”, then “Read & Speak” (on older iOS: “Spoken Content”), then “Voices”.',
      ios3: 'Tap {1}, then a voice, then the download icon. Wait until it has finished.',
      ios4: 'Close Safari completely, then open this page again.',
      mac1: 'On a Mac: open System Settings, then “Accessibility”, then “Read & Speak” (or “Spoken Content”); next to “System voice” choose “Manage Voices…” and tick a voice for {1}.',
      other1: 'On other devices: open this page on a phone, or in Microsoft Edge on a Windows computer.',
      names: 'Menu names can differ a little between devices and versions.',
      dH: 'Voices this device reports',
      dNone: 'Voices for {1}: none', dSome: 'Voices for {1}: {2}', dAll: 'All voices: {1}',
      dShow: 'Show the list', copyList: 'Copy the voice list', sendFb: 'Send it with ✎ Feedback',
      copied: 'Copied. Please paste it into your message to us (email, chat or ✎ Feedback).',
      copyBad: 'Copying did not work: please select the text in the box and copy it.',
      close: 'Close',
      stall: 'The voice did not start within 3 seconds, so reading goes on with the next sentence.',
      stallStop: 'The voice of this device does not start, so reading has stopped.',
      setBtn: 'Voice help and voice list',
      hiNote: 'For the Pāḷi words, add Hindi the same way as well: a Hindi voice then reads them. Without a Hindi voice the {1} voice reads them in its own spelling.',
      hpH: 'No voice for reading aloud?',
      hpP: 'If the speaker at the top of the page is grey, this device has no voice for your text language. The help shows how to add one and lists the voices this device reports.' };
    const vhT = (k, a, b) => uiS(VH[k], VH[k]).split('{1}').join(a == null ? '' : a).split('{2}').join(b == null ? '' : b);
    function vhPlatform() {
      const ua = navigator.userAgent || '', mac = /Macintosh/.test(ua);
      if (/iPhone|iPad|iPod/.test(ua) || (mac && navigator.maxTouchPoints > 1)) return 'ios';
      if (/Android/.test(ua)) return 'android';
      if (/Windows/.test(ua)) return /Edg\//.test(ua) ? 'win-edge' : 'win';
      return mac ? 'mac' : 'other';
    }
    const vhXiaomi = () => /Xiaomi|Redmi|POCO|MIUI|HyperOS/i.test(navigator.userAgent || '') || /^(Xiaomi|Redmi|POCO|Mi )/i.test(VHI.model || '');
    const VHI = { model: '', winVer: '' };                         // from navigator.userAgentData (Chromium), once
    function vhHigh(then) {
      const d = navigator.userAgentData; if (!d || !d.getHighEntropyValues || VHI.asked) return;
      VHI.asked = true;
      d.getHighEntropyValues(['model', 'platformVersion']).then(v => {
        VHI.model = v.model || ''; if (v.platform === 'Windows' && v.platformVersion) VHI.winVer = parseInt(v.platformVersion, 10) >= 13 ? 'Windows 11' : 'Windows 10';
        then();
      }).catch(() => {});
    }
    // the text to send back: what getVoices() returns here (VMC.lord's question), the browser, and the stalls
    function vhList() {
      let all = []; try { all = TTS() ? Array.from(window.speechSynthesis.getVoices() || []) : []; } catch (e) { all = []; }
      const c = S.lang, mine = voicesFor(c), by = {};
      all.forEach(v => { const l = String(v.lang || '?'); by[l] = (by[l] || 0) + 1; });
      const row = v => '  ' + v.name + ' | ' + v.lang + ' | ' + (v.localService === false ? 'online' : 'local') + (v.default ? ' | default' : '');
      const L = ['Nissaya Reader voice list (' + new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC)',
        'Page: ' + location.href.split('#')[0],
        'Browser: ' + navigator.userAgent + (VHI.model ? ' | model ' + VHI.model : '') + (VHI.winVer ? ' | ' + VHI.winVer : ''),
        'Seen as: ' + vhPlatform() + ' · screen language ' + uiLang() + ' · text language ' + c + ' (' + langName(c) + ')',
        'speechSynthesis: ' + (TTS() ? 'yes' : 'no') + ' · voice did not start: ' + WD.total + ' times',
        'Voices for ' + langName(c) + ': ' + mine.length].concat(mine.map(row),
        ['All voices: ' + all.length + ' in ' + Object.keys(by).length + ' languages: ' + Object.keys(by).sort().map(l => l + ' ' + by[l]).join(', ')],
        all.length && all.length <= 40 ? all.filter(v => !mine.includes(v)).map(row) : []);
      return L.join('\n').slice(0, 2900);
    }
    function vhCopy(text, st, ok) {
      const done = good => { st.textContent = good ? ok : vhT('copyBad'); };
      const old = () => { try { const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); const r = document.execCommand('copy'); ta.remove(); done(r); } catch (e) { done(false); } };
      try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => done(true), old); else old(); } catch (e) { old(); }
    }
    function vhHtml() {
      // the language's name in the interface language ("tiếng Việt" inside a Vietnamese sentence); where the device shows
      // a list of languages (win4, and6, ios3, mac1) also its English name, as a device set to English shows it
      const en = langName(S.lang), own = uiS(en, en).replace(/^Tiếng /, uiLang() === 'vi' ? 'tiếng ' : 'Tiếng '), both = own === en ? en : own + ' / ' + en;
      const P = vhPlatform(), hasV = voicesFor(S.lang).length > 0, nm = k => /^(win4|and6|ios3|mac1)$/.test(k) ? both : own;
      const li = (...ks) => '<ol>' + ks.map(k => '<li>' + esc(vhT(k, nm(k))) + '</li>').join('') + '</ol>';
      const p = (k, cls) => '<p' + (cls ? ' class="' + cls + '"' : '') + '>' + esc(vhT(k, nm(k))) + '</p>';
      const h3 = k => '<h3>' + esc(vhT(k, own)) + '</h3>', ln = own;
      const win = li('win1', 'win2', 'win3', 'win4', 'win5');
      let h = '<button type="button" class="vh-x" data-vh="close" aria-label="' + esc(vhT('close')) + '">×</button><h2 id="vh-title">' + esc(vhT(hasV ? 'setBtn' : 'title', ln)) + '</h2>' + (hasV ? '' : p('intro'));
      if (!hasV) {
        // Msg 37 (Jansen's question): the Pāḷi words are read by a Hindi voice only where the device has one ("Hindi, final a
        // held"); without it the text language's voice reads them respelled (PaliSpeech hindiOn). So: add Hindi as well.
        const hi = S.lang !== 'hi' && S.lang !== 'ja' ? p('hiNote') : '';
        if (P === 'win') h += h3('edgeH') + p('edgeP') + li('edge1', 'edge2', 'edge3') + '<div class="vh-btns"><button type="button" class="vh-main" data-vh="link">' + esc(vhT('copyLink')) + '</button><span class="vh-st" data-vh="link-st" role="status"></span></div>' + h3('winH') + win + hi + p('winNo');
        else if (P === 'win-edge') h += p('eOnline') + li('eOnline1') + h3('eWinH') + win + hi;
        else if (P === 'android') h += li('and1', 'and2', 'and3', 'and4', 'and5', 'and6', 'and7') + hi + p('and8') +
          '<details data-vh="xiaomi"' + (vhXiaomi() ? ' open' : '') + '><summary>' + esc(vhT('xiH')) + '</summary>' + p('xi1') + li('xi2', 'xi3', 'xi4') + '</details>';
        else if (P === 'ios') h += li('ios1', 'ios2', 'ios3', 'ios4') + hi;
        else h += p('mac1') + p('other1');
        h += p('names', 'vh-st');
      }
      const mine = voicesFor(S.lang); let n = 0; try { n = TTS() ? (window.speechSynthesis.getVoices() || []).length : 0; } catch (e) {}
      h += '<div class="vh-diag">' + h3('dH') + '<p>' + esc(mine.length ? vhT('dSome', ln, mine.map(v => v.name).join(', ')) : vhT('dNone', ln)) + '</p><p>' + esc(vhT('dAll', n)) + '</p>' +
        '<details><summary>' + esc(vhT('dShow')) + '</summary><textarea readonly data-vh="list" aria-label="' + esc(vhT('dH')) + '"></textarea></details>' +
        '<div class="vh-btns"><button type="button" class="vh-main" data-vh="copy">' + esc(vhT('copyList')) + '</button><button type="button" data-vh="fb">' + esc(vhT('sendFb')) + '</button><span class="vh-st" data-vh="copy-st" role="status"></span></div></div>' +
        '<div class="vh-foot"><button type="button" data-vh="close">' + esc(vhT('close')) + '</button></div>';
      return h;
    }
    let vhBack = null;
    function vhClose() { const w = $('vhelp'); if (w) w.remove(); if (vhBack && vhBack.focus) try { vhBack.focus(); } catch (e) {} vhBack = null; }
    function vhOpen() {
      vhClose(); vhBack = document.activeElement;
      const w = document.createElement('div'); w.dataset.r = 'vhelp'; w.className = 'notr';
      w.innerHTML = '<div class="vh-card" role="dialog" aria-modal="true" aria-labelledby="vh-title" tabindex="-1"></div>';
      document.body.appendChild(w);
      const card = w.firstChild, draw = () => {
        card.innerHTML = vhHtml();
        const ta = card.querySelector('[data-vh="list"]'); if (ta) ta.value = vhList();
        card.querySelectorAll('[data-vh="close"]').forEach(b => b.onclick = vhClose);
        const lk = card.querySelector('[data-vh="link"]'); if (lk) lk.onclick = () => vhCopy(location.href.split('#')[0], card.querySelector('[data-vh="link-st"]'), vhT('linkOk'));
        card.querySelector('[data-vh="copy"]').onclick = () => vhCopy(vhList(), card.querySelector('[data-vh="copy-st"]'), vhT('copied'));
        card.querySelector('[data-vh="fb"]').onclick = () => {
          const t = vhList(); vhClose(); openFeedback();
          const m = $('fb-msg'); if (m) { m.value = t + '\n\n' + (m.value || ''); m.dispatchEvent(new Event('input', { bubbles: true })); }
        };
      };
      draw(); vhHigh(() => { if (w.isConnected) { const ta = card.querySelector('[data-vh="list"]'); if (ta) ta.value = vhList(); const x = card.querySelector('[data-vh="xiaomi"]'); if (x && vhXiaomi()) x.open = true; } });
      w.addEventListener('click', e => { if (e.target === w) vhClose(); });
      w.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); vhClose(); } });
      card.focus();
    }
    // the grey speaker is grey for want of a voice (not because the text is untranslated or no language is chosen)
    const raNoVoice = () => S.mode === 'reader' && RA.what !== 'pali' && S.lang !== 'none' && has(T, S.lang) && voicesFor(S.lang).length === 0;
    /* Msg 37 (Jansen, 25 Dec 2026: "only for languages where most devices can easily get a voice ... NOT for Sinhala, Tamil,
       Hungarian, Thai, Marathi, Khmer and similar"): the grey speaker opens the help only for these; the others keep the
       plain grey speaker that says why (build/review/msg37/voices.md, the table per language).
       Msg 39 (Jansen, 25 Dec 2026, "(4) A"): Hungarian and Thai get the help popup too */
    const VH_LANGS = new Set(['en', 'fr', 'de', 'it', 'cs', 'ru', 'vi', 'hi', 'ja', 'hu', 'th']);
    const raHelpable = () => VH_LANGS.has(S.lang);
    /* Msg 37 watchdog (GDR item 53: "if an utterance does not start within about 3 s, go on"): every utterance goes
       through raSay(u, item). The first one that is waiting must fire onstart within 3 s (6 s before any voice of this
       page has started: engines warm up); if not, the reader says so, cancels it and goes on with the next item; after
       3 such items in a row it stops and says so. A browser that ends utterances without onstart turns it off. */
    const WD = { t: 0, q: [], stalls: 0, total: 0, warm: false, startless: false, ms: 3000, first: 6000 };
    function raArm() {
      clearTimeout(WD.t);
      const h = WD.q[0]; if (!h || h.started || WD.startless) return;
      // Msg 37 (chrome-hindi): Chrome's network Hindi voice, not used for NETW_IDLE ms, may need several seconds (NETW_MS)
      WD.t = setTimeout(() => raStall(h), netHi(h.u && h.u.voice) && Date.now() - NETW.at > NETW_IDLE ? Math.max(NETW_MS, WD.first) : WD.warm ? WD.ms : WD.first);
    }
    function raSay(u, i) {
      WD.q = WD.q.filter(x => x.gen === RA.gen);                     // older ones ended or were cancelled
      const e = { u, i, gen: RA.gen, started: false }; WD.q.push(e);
      const os = u.onstart, oe = u.onend, oer = u.onerror;
      const gone = () => { const k = WD.q.indexOf(e); if (k >= 0) WD.q.splice(k, 1); raArm(); };
      const net = netHi(u.voice);                                    // Msg 37 (chrome-hindi): when the network Hindi voice last spoke
      u.onstart = ev => { if (net) NETW.at = Date.now(); e.started = true; WD.warm = true; WD.stalls = 0; clearTimeout(WD.t); if (os) os.call(u, ev); };
      u.onend = ev => { if (net) NETW.at = Date.now(); if (!e.started && WD.q[0] === e) WD.startless = true; gone(); if (oe) oe.call(u, ev); };
      u.onerror = ev => { gone(); if (oer) oer.call(u, ev); };
      if (WD.q.length === 1) raArm();
      window.speechSynthesis.speak(u);
    }
    function raStall(h) {
      if (h.gen !== RA.gen || !RA.on || RA.paused || h.started || WD.q[0] !== h) return;
      WD.stalls++; WD.total++; WD.q = [];
      if (WD.stalls >= 3) { raStop(); toast(VH.stallStop); return; }
      /* Msg 37 (chrome-hindi): Chrome's network Hindi voice did not answer (no network, or Google's server too slow): the
         same sentence again from its start, its Pāḷi now read by a Hindi voice of the device or by the reader's own voice
         (hiFail; hindiVoice, raPlan), instead of leaving out the rest of the sentence */
      if (netHi(h.u && h.u.voice)) { hiFail(h.u.voice, NETW_BAD); raCancel(); RA.i = Math.min(h.i != null ? h.i : RA.i, RA.items.length); raSpeak(); return; }
      toast(VH.stall);
      raCancel(); RA.i = Math.min((h.i != null ? h.i : RA.i) + 1, RA.items.length); raSpeak();
    }
    document.addEventListener('click', e => {
      const a = e.target.closest && e.target.closest('[data-ra] [data-ra-act]'); if (!a || a.tagName === 'INPUT') return;
      e.stopPropagation();
      const act = a.dataset.raAct;
      if (act === 'toggle') raToggle(); else if (act === 'stop') raStop(); else if (act === 'mode') raSetMode(RA.mode === 'all' ? 'page' : 'all');
    });
    document.addEventListener('change', e => { const a = e.target.closest && e.target.closest('[data-ra] [data-ra-act="notes"]'); if (a) raSetNotes(a.checked); });
    document.addEventListener('change', e => { const a = e.target.closest && e.target.closest('[data-ra] .ra-what'); if (a) raSetWhat(a.value); });   // Msg 37
    document.addEventListener('keydown', e => {                       // on the switch, ← = page and → = all (the arrows do not turn the page there)
      const sw = e.target.closest && e.target.closest('.ra-sw'); if (!sw || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
      e.preventDefault(); e.stopPropagation(); if (sw.closest('.ra-off')) return; raSetMode(e.key === 'ArrowRight' ? 'all' : 'page');
    }, true);
    if (TTS()) {
      const onVoices = () => {                                       // the voices arrive late: the speaker icons, the grey state and Set follow
        VC.all = null;                                               // Msg 37: the kept voice list is out of date
        if (S.mode === 'reader' && RA.shown !== raCan()) raMount();
        if (document.querySelector('.lg-spk')) renderLang();
        const m = $('setlc'); if (m && m.classList.contains('show') && !resetAsk) renderSetLC();
      };
      try { if (window.speechSynthesis.addEventListener) window.speechSynthesis.addEventListener('voiceschanged', onVoices); else window.speechSynthesis.onvoiceschanged = onVoices; } catch (e) {}
      // Msg 26b: getVoices() is often empty at first (Chrome, Edge's online voices): wait for voiceschanged or 2 s, whichever
      // comes first, then draw again; the listener above stays, so voices that come later still un-grey the controls
      let first = []; try { first = window.speechSynthesis.getVoices() || []; } catch (e) {}
      if (!first.length) new Promise(res => {
        try { if (window.speechSynthesis.addEventListener) window.speechSynthesis.addEventListener('voiceschanged', res, { once: true }); } catch (e) {}
        setTimeout(res, 2000);
      }).then(onVoices);
    }
    window.addEventListener('pagehide', () => raStop(true));
    window.NissayaReadAloud = { where: () => ({ text: S.text, page: S.page, lang: S.lang, mode: S.mode }), state: RA, items: () => raItems(), start: raStart, stop: () => raStop(), toggle: raToggle, setMode: raSetMode, setNotes: raSetNotes, voice: c => (c && c !== S.lang ? bestVoice(c) : readerVoice()), next: raNextPart,
      can: () => raCan(), why: () => raWhy(), plan: t => raPlan(t), partVoice: l => partVoice(l), settings: () => ({ rate: S.rate, voices: S.voices, myFont: S.myFont, lh: S.lh, marks: S.marks, resume: S.resume, viTerms: S.viTerms, paliBy: S.paliBy, paliRate: S.paliRate, trim: S.trim, hiVoice: S.hiVoice, wake: S.wake, enIN: S.enIN }),
      parts: (t, pali) => raParts(t, pali), paliBy: () => paliBy(), setWhat: raSetWhat, route: () => paliRoute(), enINVoice: () => enINVoice(), wake: () => RA.wl };   // Msg 37: setWhat, route, wake
    Object.assign(window.NissayaReadAloud, { voiceHelp: () => vhOpen(), voiceList: () => vhList(), watchdog: WD, noVoice: () => raNoVoice(), hiWarm: HIW, netHi: NETW, hindiVoice: () => hindiVoice() });   // Msg 37 (agent voices; netHi, hindiVoice: agent chrome-hindi)

    /* ---------------- side panel: Mūla, Ṭīkā, or the other nissaya ----------------
       The panel uses the same languages, letters and order as the main view. */
    const showPP = () => S.showPali || S.lang === 'none';
    /* Msg 24 (Jansen, 23 Dec 2026): the sidebar header names the language that is really shown. With French chosen and
       no French in the sidebar, it says "Pali with English (AI)", not "Pali with French (AI)". The body counts what it
       shows (LBL: own = the chosen language, en = grey English, mm = grey Burmese) and the header is made from that count.
       Checked by build/tests/split_tr_test.js (part "label"). */
    const LBL = { own: 0, en: 0, mm: 0 };
    const lblCount = r => { if (r && r.t && !r.fb) LBL.own++; else if (r && r.t) LBL.en++; else LBL.mm++; };
    const shownCode = () => S.lang === 'none' || S.lang === 'mm' || LBL.own || (!LBL.en && !LBL.mm) ? S.lang : LBL.en ? 'en' : 'mm';
    /* Msg 26 (Jansen, 23 Dec 2026): a Mūla whose data says src "mm-official" is the official Burmese Tipiṭaka translation
       (its Burmese is that book's text, its English our own translation of that Burmese). Header: Burmese = "Official
       Burmese Tipiṭaka Version"; every other language = "Translation of the Official Burmese Tipiṭaka Version" and the
       language really shown with "(AI)" (Msg 44, 27 Dec 2026: every Mūla English is the digital assistant's translation from the Pāḷi).
       Without the field: the same, without the official-version header. Checked by build/tests/split_tr_test.js (part "label"). */
    const mmOfficial = (nm, X) => nm === 'mula' && !X && !!(A() && A().mula && A().mula.src === 'mm-official');
    function langLabel(nm, X) {
      if (S.lang === 'none') return 'Pāḷi';
      const c = shownCode();
      if (mmOfficial(nm, X)) return c === 'mm' ? 'Official Burmese Tipiṭaka Version' : 'Translation of the Official Burmese Tipiṭaka Version · ' + langName(c) + ' (AI)';
      const name = c === 'mm' ? (X ? 'Burmese' : 'Burmese (AI)')      // a nissaya's Burmese is the book's own; the Mūla's and the Ṭīkā's are AI
        : langName(c) + ' (AI)';
      return showPP() ? 'Pāḷi with ' + name : name;
    }
    function layerHtml(name, only) {                                 // Msg 47: only = which paragraphs (the Mūla beside a Mūla Nissaya)                                       // Mūla, or a Ṭīkā without nissaya: Pali sentences with their translation
      LBL.own = LBL.en = LBL.mm = 0;
      const L = A()[name], mark = name === 'mula' ? 'ml' : 'tk';
      const hit = new Set(flash[name]);
      const linked = {};
      (name === 'dtd' ? A().dtd.links : links().filter(l => l.t === (name === 'mula' ? 'm' : 't'))).forEach(l => l.b.forEach(k => { linked[k] = linked[k] || l; }));
      const onPage = new Set(T.layer === 'A' ? T.words.filter(w => w.page === T.pages[S.page]).map(w => w.i) : []);
      const unf = {}; (L.unfound || []).forEach((u, j) => u.b.forEach(k => { if (!(k in unf)) unf[k] = j; }));   // Msg 22
      /* Msg 22 (Jansen): the Mūla and the Purāṇaṭīkā (and a ṭīkā shown without its nissaya) carry AI translations: one line
         at the top says so. Msg 23: also for Burmese (AI sentences); not for no translation (Msg 44: also for the Mūla in English);
         never for a nissaya (the book's own text, nissayaBody). */
      /* Msg 24 (Jansen): the Mūla and the Purāṇaṭīkā follow "Translation after" like the nissayas: sentence = each Pali
         sentence with its translation; paragraph and page = the Pali of a paragraph, then its translation (these texts have
         no printed pages here, so "page" goes by paragraph).
         Msg 32 (Jansen, 24 Dec 2026: "I set word but it shows paragraphs or sentences"): word = the Pāḷi word by word, each
         word in its own box that opens its meanings in the dictionary (the meanings the nissaya books give for the same
         word); the AI translation follows each sentence. No nissaya of these texts exists (in the registry of typed nissayas), and an
         AI meaning under each word would be an invented nissaya (README, strict rule), so the line at the top says so.
         History and reasons: build/review/msg32/puranatika_sidebar.md. */
      const place = currentSettings().place, byPara = S.lang !== 'none' && (place === 'paragraph' || place === 'page');
      const wordMode = place === 'word' && S.lang !== 'none';
      /* Msg 35 (Jansen, 24 Dec 2026: "Now Purāṇaṭīkā works sentence, paragraph, and page well. Set it up also to show
         word-by-word."): where the part has word meanings of the Purāṇaṭīkā (L.ww; build/dtd_words.py: made by the digital
         assistant from the Pāḷi with the sentence translations and the nissayas' meanings of the same forms, then
         confirmed; packs key "dw", "k" or "k-k2" -> meaning), word mode shows word boxes like the main text and the
         Abhinavaṭīkā Nissaya: the Pāḷi word (or word group) with its meaning in the Text language underneath (grey
         English where that language has none yet, trOf), no sentence translation. The "(AI)" header and the AI line at the
         top mark them. A click on a box opens its dictionary meanings; a marked word still jumps to the Aṭṭhakathā. */
      // Msg 35 round 4 (Jansen, 25 Dec 2026: "B, but not in the style of Nissaya, it should be simply translation"): Burmese
      // has its own word meanings, a plain translation (no notes, no alternative readings), in the base data (L.wm, no pack);
      // a part without them keeps the Msg 32 way (Pāḷi word boxes with the dictionary card, the Burmese sentence after each sentence)
      const isMy = S.lang === 'mm', wm = wordMode && name === 'dtd' && !!L.ww && (!isMy || !!L.wm), dwSpan = {};
      if (wm) { const E = isMy ? L.wm : (TRL(A(), 'en').dw || TRL(A(), S.lang).dw || {}); Object.keys(E).forEach(kk => { const [a, b] = kk.split('-').map(Number); dwSpan[a] = { b: isNaN(b) ? a : b, kk }; }); }
      const bookName = name === 'mula' ? 'The Mūla' : name === 'dtd' ? 'The ' + MULATIKA : 'The ' + TK();
      const wordNote = S.lang === 'none' || wm ? '' : wordMode ? '<div class="lg-not">' + esc(bookName + ' has no word-by-word meanings: no nissaya of it is available. Click a Pāḷi word for its meanings in the dictionary; the translation follows each sentence.') + '</div>'
        : place === 'page' ? '<div class="lg-not">' + esc(bookName + ' has no page breaks here; the translation follows each paragraph.') + '</div>' : '';
      const body = L.paras.filter(p => !only || only(p)).map(p => {
        const one = s => {
        const hs = s.ro.map((ro, j) => {
          const k = s.k + j, l = linked[k], x = lw(ro, s.my[j]);
          let h;
          if (!l && k in unf) h = '<span class="pw-k uf ' + mark + '" data-u="' + name + ':' + unf[k] + '" title="' + esc(unfoundText(L.unfound[unf[k]], name === 'mula' ? 'Mūla' : name === 'dtd' ? MULATIKA : TK())) + '">' + esc(x) + '</span>';
          else if (!l) h = hit.has(k) ? '<span class="pw-fl flash">' + esc(x) + '</span>' : esc(x);     // Msg 32: a place opened from the dictionary
          else {
            const here = l.a.some(i => onPage.has(i));
            const ck = cornersOfKey(A(), name, k), cm = cmHtml(name === 'mula' ? 'M' : name === 'dtd' ? 'D' : 'T', ck, 'data-ca="' + esc(A().id) + '" data-cn="' + name + '" data-ck="' + k + '"', A());   // Msg 50: corner marks
            h = '<span class="pw-k ' + mark + (name === 'mula' ? ' xa' : '') + cmClsOf(ck) + (here ? ' here' : '') + (hit.has(k) ? ' flash' : '') + '" data-' + (name === 'dtd' ? 'd' : 'l') + '="' + l.id + '" title="Click to find it in the nissaya">' + esc(x) + cm + '</span>';
          }
          return h;
        });
        if (wm) {                                                    // Msg 35: word boxes with the meaning underneath
          let boxes = '', j = 0;
          const last = s.k + s.ro.length - 1;
          while (j < s.ro.length) {
            const k = s.k + j, sp = dwSpan[k], e = sp ? Math.min(sp.b, last) : k;
            const r = !sp ? { t: '', fb: false } : isMy ? { t: L.wm[sp.kk] || '', fb: false } : trOf(A(), 'dw', sp.kk);
            lblCount(r);
            const P = showPP() ? '<span class="' + pcls() + '">' + hs.slice(j, e - s.k + 1).join(' ') + '</span>' : '';
            const Tt = '<span class="t ' + (isMy ? 'my' : 'en lg-' + S.lang) + '">' + (r.t ? (isMy ? esc(r.t) : r.fb ? fbSpan(emph(r.t)) : emph(r.t)) : '<span class="missing">—</span>') + '</span>';
            boxes += '<span class="w pw-w pw-dw" data-dk="' + keyRo(s.ro[j]) + '" title="Click for its meanings in the dictionary">' + (S.order === 'TP' ? Tt + P : P + Tt) + '</span> ';
            j = e - s.k + 1;
          }
          return { words: boxes, t: '' };
        }
        // Msg 32: word mode = one box per Pāḷi word; a click opens its meanings in the dictionary (a marked word still jumps)
        const words = hs.map((h, j) => wordMode ? '<span class="pw-wd" data-dk="' + keyRo(s.ro[j]) + '" title="Click for its meanings in the dictionary">' + h + '</span>' : h).join(' ');
        const own = S.lang === 'mm' ? s.bm : (S.lang === 'en' && s.en) ? s.en : (((TRP(A()) || {})[name === 'mula' ? 'mu' : name === 'dtd' ? 'd' : 't'] || {})[s.s] || '');
        const tr = own || (S.lang !== 'mm' ? s.en : ''), fb = !own && !!tr;     // Msg 19: a missing translation is grey English
        if (S.lang !== 'none' && (tr || s.bm)) lblCount({ t: tr, fb });
        const t0 = S.lang === 'none' ? '' : tr ? (S.lang === 'mm' ? esc(tr) : fb ? fbSpan(emph(tr)) : emph(tr)) : (s.bm ? fbSpan(esc(s.bm), true) : '');
        // Msg 45 (Jansen, 28 Dec 2026, RULES.md 21): the other possible translations of a Mūla sentence, in a popup
        const t = t0 && name === 'mula' && s.alt && s.alt.length ? t0 + ' <button type="button" class="mu-alt" data-alt="' + esc(JSON.stringify(s.alt)) + '" title="' + esc(uiT('Other possible translations')) + '" aria-label="' + esc(uiT('Other possible translations')) + '">ⓘ</button>' : t0;
        return { words, t };
        };
        const ss = p.ss.map(one), tcl = 'pw-en' + (S.lang === 'mm' ? ' my' : ' lg-' + S.lang), pcl = 'pw-pali ' + pcls().slice(2);
        const pair = (P, Tt, cls) => '<div class="' + cls + (S.order === 'TP' ? ' tp' : '') + '">' + (S.order === 'TP' ? Tt + P : P + Tt) + '</div>';
        const inner = wm ? '<div class="pn-nis"><div class="pn-ws">' + ss.map(x => x.words).join('') + '</div></div>'   // Msg 35
          : byPara
          ? pair(showPP() ? '<div class="' + pcl + '">' + ss.map(x => x.words).join(' ') + '</div>' : '', '<div class="' + tcl + '">' + ss.map(x => x.t).filter(Boolean).join(' ') + '</div>', 'pw-s pw-par')
          : ss.map(x => pair(showPP() ? '<div class="' + pcl + '">' + x.words + '</div>' : '', S.lang === 'none' ? '' : '<div class="' + tcl + '">' + x.t + '</div>', 'pw-s')).join('');
        return '<div class="pw-p">' + (p.num ? '<span class="pw-n">¶ ' + p.num + '</span>' : '') + inner + '</div>';
      }).join('');
      // the AI line names the language really shown (Msg 24); Msg 44 (27 Dec 2026): the Mūla English is the digital assistant's too
      const c = shownCode();
      const aiAll = name === 'mula' && mmOfficial(name) && S.lang !== 'none' && c !== 'mm' ?   // Msg 45 (Jansen, 28 Dec 2026, RULES.md 21)
        '<div class="ai-all">' + esc(('The {1} translation below was made by the digital assistant directly from the official Burmese translation of the Mūla (Ministry of Religious Affairs), not from the Pāḷi. Other possible translations are in the popups ⓘ.').replace('{1}', langName(c))) + '</div>'
        : S.lang !== 'none' && !(mmOfficial(name) && c === 'mm') ?   // Msg 23: the Burmese sentences here are AI too (Msg 26: not the official Burmese Tipiṭaka's)
        '<div class="ai-all">' + esc((name === 'dtd'   // Msg 35 round 4 (Jansen): one clear line at the top of the Purāṇaṭīkā sidebar, so no "[AI: …]" inside it
          ? 'The {1} translation of the ' + MULATIKA + ' below, sentences and word meanings, was made by the digital assistant.'
          : 'All of the {1} translations below were made by the digital assistant.').replace('{1}', langName(c))) + '</div>' : '';
      return aiAll + wordNote + body;
    }
    // the sentence translation of X in language l, if there is one
    const sentIn = (X, st, l) => l === 'en' ? (st.en || (((window.NISSAYA_TR || {})[X.id] || {}).en || {}).s?.[st.id] || '') : ((((window.NISSAYA_TR || {})[X.id] || {})[l] || {}).s || {})[st.id] || '';
    /* Msg 19 (Jansen, 22 Dec 2026): the sidebar follows the reader settings exactly like the main text: "Translation
       after" word / sentence / paragraph / page, the order, the language. A missing translation never changes the
       layout; it is shown grey item by item (trOf). Reader settings are system-wide; see WEBSITE_RULES.md §2. */
    function nissayaHtml(X) { return nissayaBody(X); }
    function nissayaBody(X) {                                       // the other nissaya, laid out as the main view
      const place = currentSettings().place, order = S.order;
      const mapT = {}, mapM = {};
      links().forEach(l => {
        if (X.layer === 'T') { if (l.t === 't' && ownTN(l, X.id)) (l.tw || []).forEach(i => { mapT[i] = mapT[i] || l; }); }
        else if (X.layer === 'A') l.a.forEach(i => { if (l.t === 't' && l.tw && ownTN(l, T.id)) mapT[i] = mapT[i] || l; if (l.t === 'm') mapM[i] = mapM[i] || l; });
        // Msg 50: never for the Mūla Nissaya (X.layer M): l.a are the Aṭṭhakathā's word numbers, not its own (the heading fault)
      });
      const onPage = new Set(T.words.filter(w => w.page === T.pages[S.page]).map(w => w.i));
      // Msg 47: the Mūla Nissaya in the sidebar (X.layer M), or the Mūla Nissaya as the main text (mKeys = the Mūla words of its page)
      const mKeys = T.layer === 'M' ? new Set(T.words.filter(w => w.page === T.pages[S.page]).flatMap(w => mnKeys(T, w))) : null;
      const here = l => mKeys ? (X.layer === 'A' && l.t === 'm' && l.b.some(k => mKeys.has(k))) : X.layer === 'M' ? (T.layer === 'A' && l.a.some(i => onPage.has(i)))
        : X.layer === 'T' ? l.a.some(i => onPage.has(i)) : ownTN(l, T.id) && (l.tw || []).some(i => onPage.has(i));
      const hit = new Set(flash.nis || []);
      const ufX = {}; (X.unfound || []).forEach(u => u.w.forEach(i => { ufX[i] = ufX[i] || u; }));      // Msg 22
      const wordMode = place === 'word' && S.lang !== 'none';
      LBL.own = LBL.en = LBL.mm = 0;
      if (wordMode && S.lang !== 'mm') X.words.forEach(w => { if (!w.drop && !(bare(w) && !w.mm)) lblCount(trOf(X, 'w', w.i, w.en)); });
      const sentTx = st => {                                        // one sentence's translation (or, in Burmese, its meanings)
        const my = X.words.filter(w => w.sent === st.id && !w.drop && !isAlt(w, X) && (w.mm || w.fill)).map(w => mmFull(w)).join(' ');
        if (S.lang === 'mm') return '<span class="my">' + my + '</span>';
        const r = trOf(X, 's', st.id, st.en); lblCount(r);             // Msg 24: the header names what is shown
        return r.t ? (r.fb ? fbSpan(emph(r.t)) : emph(r.t)) : fbSpan(my, true);   // no translation at all: the book's Burmese, grey
      };
      const trOfSents = ids => S.lang === 'none' ? '' : '<div class="pw-st ' + (S.lang === 'mm' ? 'my' : 'lg-' + S.lang) + '">' + ids.map(k => X.sentences[k] ? sentTx(X.sentences[k]) : '').join(' ') + '</div>';
      let html = '', pg = null, para = null, buf = '', bufS = [], sb = '', sbS = null;
      const endSent = () => {                                       // a sentence's words, and in sentence mode its translation
        if (!sb) return;
        const tr = !wordMode && place === 'sentence' && sbS != null ? trOfSents([sbS]) : '';
        buf += order === 'TP' ? tr + sb : sb + tr; sb = '';
      };
      const flushPara = () => {
        endSent();
        if (!buf && !bufS.length) return;
        const tr = !wordMode && (place === 'paragraph' || place === 'page') ? trOfSents(bufS) : '';
        html += order === 'TP' && tr ? tr + '<div class="pn-ws">' + buf + '</div>' : '<div class="pn-ws">' + buf + '</div>' + tr;
        buf = ''; bufS = [];
      };
      X.words.forEach(w => {
        if (bare(w) && !w.mm) return;                               // a note without a Pali word: read it in the main window
        if (w.page !== pg) { flushPara(); html += '<div class="pn-pg">page ' + w.page + '</div>'; pg = w.page; para = w.para; }
        else if (w.para !== para) { flushPara(); para = w.para; }
        if (!bufS.includes(w.sent)) bufS.push(w.sent);
        const lx = X.layer === 'M' ? mlOfKeys(partOf(X), mnKeys(X, w)) : null;     // Msg 47: a Mūla Nissaya unit explained in the Aṭṭhakathā
        const lt = mapT[w.i], lm = mapM[w.i], l = lx ? lx[0] : (lt || lm);
        const alt = isAlt(w, X);
        if (alt && foldAlt()) return;                               // its meaning is in the word box of the word before
        if (w.drop) return;
        const nextW = X.words[w.i + 1], lastOfSent = !nextW || nextW.sent !== w.sent;
        const P = !showPP() ? '' : X.layer === 'M' && w.role === 'remark' ? mnRemark()   // Msg 47: the book's "အမှာ" (remark) has no Pāḷi of its own
          : '<span class="' + pcls() + '">' + otherWay(w) + (w.n && w.n.paren ? '(' : '') + esc(pali(w)) + (w.n && w.n.paren ? ')' : '') + '</span>';
        let Tt = '';
        if (wordMode) {
          const add = w.add === 'mm';
          Tt = S.lang === 'mm' ? '<span class="t my">' + (add ? '<span class="br">[</span>' : '') + (w.mm || w.fill ? mmOf(w, true, X) : '<span class="missing">—</span>') + (add ? '<span class="br">]</span>' : '') + altMark(w, X) + '</span>'
            : '<span class="t en lg-' + S.lang + '">' + wordTr(X, w) + altMark(w, X) + '</span>';
        }
        const cls = 'w pw-w' + (lm ? ' ml' : '') + (lt ? ' tl' : '') + (lx && lx.length ? ' xa' : '') + (X.layer === 'M' && w.src === 'moethi' ? ' mn-mt' : '') + (!l && ufX[w.i] ? ufCls(ufX[w.i]) : '') + (l && here(l) ? ' here' : '') + (hit.has(w.i) ? ' flash' : '') + (wordMode ? '' : ' pw-only') + cmCls(X, w);   // Msg 50
        if (sbS !== w.sent) { endSent(); sbS = w.sent; }
        sb += '<span class="' + cls + '" data-i="' + w.i + '"' + (lx && l ? ' data-mx="' + esc(X.id) + '" data-l="' + l.id + '" data-ls=" ' + lx.map(z => z.id).join(' ') + ' " title="' + esc(uiT('Click: Staircase View, or find it in the Aṭṭhakathā Nissaya')) + '"' : l ? ' data-l="' + l.id + '" title="Click to find it in the main text"' : ufX[w.i] ? ' title="' + esc(unfoundText(ufX[w.i], X.layer === 'A' ? 'Aṭṭhakathā' : TK())) + '"' : '') + '>' + (order === 'PT' ? P + Tt : Tt + P) + mnMarks(w, X) + cmWord(X, w) + '</span> ';
        if (lastOfSent) endSent();
      });
      flushPara();
      return '<div class="pn-nis">' + html + '</div></div>';
    }
    const pickD = () => !!(DTD() && S.tikaPick === 'dtd');      // the sidebar's second place shows Dhammapāla's Ṭīkā (Msg 21)
    const otherName = () => T.layer === 'T' ? 'Aṭṭhakathā' : pickD() ? MULATIKA : TK();
    function panelHead(name, X) {
      const a = A();
      let title, key, swap = '';
      if (X) {
        title = X.layer === 'T' ? TK() + ' Nissaya' : 'Aṭṭhakathā Nissaya';
        key = X.layer === 'T' ? '<span class="tk-key">marked</span> = explains a word of the Aṭṭhakathā; bold = on this page' : '<mark class="ml">marked</mark> = quotes the Mūla · <span class="tk-key">marked</span> = explained on this ' + TK() + ' page';
        swap = V === 2 ? '' : '<button class="pn-swap" data-swap="1" title="Put the ' + title + ' in the main window and the ' + (X.layer === 'T' ? 'Aṭṭhakathā' : TK()) + ' Nissaya here">⇄ Swap with the main text</button>';
        if (X.layer === 'T' && DTD()) swap += '<button class="pn-swap" data-pick="dtd" title="Switch the sidebar to the ' + MULATIKA + '">⇄ ' + MULATIKA + ' <span class="notr">· Ācariya Dhammapāla</span></button>';
      } else {
        title = name === 'mula' ? 'Mūla' + (a.mula.sutta ? ' · <span class="' + pcls() + '">' + esc(lw(a.mula.sutta, a.mula.suttaMy)) + '</span>' : '') : name === 'dtd' ? MULATIKA + ' <small class="notr">· Ācariya Dhammapāla</small>' : TK();
        if (name === 'dtd') swap = '<button class="pn-swap" data-pick="abh" title="Switch the sidebar to the ' + TK() + ' Nissaya">⇄ ' + TK() + ' Nissaya</button>';
        key = name === 'mula' ? '<mark class="ml">marked</mark> = quoted in the nissaya' : '<span class="tk-key">marked</span> = explains a word of the Aṭṭhakathā';
      }
      return '<div class="pn-h"><div class="pn-t"><b>' + title + '</b> <small' + (mmOfficial(name, X) ? ' class="pn-official"' : '') + '>' + esc(langLabel(name, X)) + '</small>' + swap + '</div>' +
        '<div class="pn-k' + (V === 2 ? ' cm-k' : '') + '">' + (V === 2 ? cmLegend(X ? X.layer : name === 'mula' ? 'M' : 'T', name === 'dtd') : key + ' · click a marked word to find it') + '</div></div>';   // Msg 50: the corner marks
    }
    /* Msg 50: the key to the corner marks of a layer (lay M, A, T), one short line; the main text has it too (renderReader) */
    function cmLegend(lay, pur) {
      const box = (p, c) => '<span class="cmk" aria-hidden="true"><i class="cmi cm-' + p + ' cm-' + c + '"></i></span>', it = (p, c, t) => '<span>' + box(p, c) + esc(t) + '</span>';
      const tk = pur ? MULATIKA : TK();
      const xs = lay === 'M' ? [it('tr', 'att', 'explained in the Aṭṭhakathā'), it('br', 'tk', 'explained in the ' + tk)]
        : lay === 'A' ? [it('tr', 'tk', 'explained in the ' + tk), it('bl', 'ml', 'explains a word of the Mūla')]
        : [it('bl', 'att', 'explains a word of the Aṭṭhakathā'), it('tl', 'ml', 'explains a word of the Mūla')];
      return '<span class="cm-leg">' + xs.join('') + '<span>' + esc('click a mark: Staircase View') + '</span></span>';
    }
    function section(name) {                                         // name: 'mula' or 'tika' (the second place: Ṭīkā, or the other nissaya)
      // Msg 24: the body first, then the header, so that the header names the language the body really shows (LBL)
      const put = (nm, body, X) => { const h = panelHead(nm, X); return h + '<div class="pn-sb">' + (X ? body.replace(/<\/div>$/, '') : body) + '</div>'; };   // Msg 47: nissayaBody ends with one </div> too many
      LBL.own = LBL.en = LBL.mm = 0;
      if (name === 'mula') return put('mula', A().mula.paras.length ? layerHtml('mula') : '<p class="pn-none">' + esc(A().mula.none || 'No Mūla for this part.') + '</p>');
      if (pickD()) return put('dtd', layerHtml('dtd'));
      const X = T.layer === 'T' ? A() : TN();
      if (X) return put('tika', nissayaHtml(X), X);
      if (!A().tika.paras.length) return put('tika', '<p class="pn-none">' + esc('The ' + TK() + ' of this section comes later: first the whole printed book in the Aṭṭhakathā, then its ' + TK() + '.') + '</p>');
      return put('tika', layerHtml('tika'));
    }
    function renderPanel() {
      const el = $('panel'); if (!el) return;
      const left = triLeft();                                        // Msg 47: the left column of "Three columns"
      document.body.classList.toggle('tri', !!left);
      if (!S.panel) { el.innerHTML = ''; return; }
      let body;
      if (V === 1) {
        const tab = S.panel;
        body = '<div class="pn-tabs">' + ['mula', 'tika'].map(n => '<button data-tab="' + n + '"' + (tab === n ? ' class="on"' : '') + '>' + (n === 'mula' ? 'Mūla' : otherName()) + '</button>').join('') + '</div><div class="pn-b">' + section(tab) + '</div>';
      } else if (V === 2) {
        /* Msg 47 (D15 (4) A, Design 2): two panes, each with its own layer; on a computer a bar between them shares the room
           (drag it); in "Three columns" the first pane is the left column. On a phone the two stand one under the other, as before. */
        const pk = paneKinds(), split = !narrow() && !left;
        if (left) { left.innerHTML = '<div class="pn-top"><span class="pn-lg">Same languages as the main text</span></div><div class="pn-b tri-b">' + paneSec(0, pk) + '</div>'; body = '<div class="pn-b tri-b">' + paneSec(1, pk) + '</div>'; }
        else body = '<div class="pn-b both' + (split ? ' split" style="--split:' + (S.split || 50) + '%' : '') + '">' + paneSec(0, pk) +
          (split ? '<div class="pn-split" role="separator" aria-orientation="horizontal" tabindex="0" title="Drag to share the room between the two panes" aria-label="Drag to share the room between the two panes"><i></i></div>' : '') + paneSec(1, pk) + '</div>';
      } else {
        body = '<div class="pn-b">' + section(S.panel) + '</div>';
      }
      const triB = V === 2 ? '<button type="button" class="pn-tri" data-r="tri-btn2" aria-pressed="' + !!left + '" title="' + (left ? 'Back to the text with the sidebar' : 'Mūla Nissaya, Aṭṭhakathā Nissaya and Abhinavaṭīkā Nissaya side by side; the side columns follow the text') + '"><i></i>' + (left ? 'Two panes' : 'Three columns') + '</button>' : '';   // Msg 47
      el.innerHTML = '<div class="pn-top"><span class="pn-grab" aria-hidden="true"></span><span class="pn-lg">Same languages as the main text</span>' + triB + '<button class="pn-x" aria-label="Close">×</button></div>' + body;
      const tb2 = el.querySelector('.pn-tri'); if (tb2) tb2.onclick = () => setTri(!left);
      const qa = sel => Array.from(el.querySelectorAll(sel)).concat(left ? Array.from(left.querySelectorAll(sel)) : []);   // Msg 47: both columns
      el.querySelector('.pn-x').onclick = () => setPanel(null);
      bindSplit(el);
      qa('[data-pane]').forEach(x => x.onchange = () => {            // Msg 47: the layer of a pane
        const i = +x.dataset.pane, P = (S.panes || [null, null]).slice(); P[i] = x.value;
        if (paneKinds().k[1 - i] === x.value) P[1 - i] = null;
        if (i === 1 && (x.value === 'dtd' || x.value === 'abh')) S.tikaPick = x.value;
        S.panes = P; save(); panelShown = false; syncControls(); renderPanel();
      });
      qa('[data-mnswap]').forEach(b => b.onclick = ev => { ev.stopPropagation(); toMainM(); });
      qa('.pw-w.xa[data-mx]').forEach(x => x.addEventListener('click', ev => { ev.stopPropagation(); scMenu({ kind: 'mn', x: x.dataset.mx, i: +x.dataset.i }, x); }));
      qa('[data-tab]').forEach(b => b.onclick = () => { S.panel = b.dataset.tab; save(); syncControls(); renderPanel(); });
      qa('[data-swap]').forEach(b => b.onclick = ev => { ev.stopPropagation(); S.panelFocus = 'tika'; switchLayer(T.layer === 'A' ? 'T' : 'A'); });
      qa('[data-pick]').forEach(b => b.onclick = ev => { ev.stopPropagation(); S.tikaPick = b.dataset.pick; if (S.panes) S.panes = [S.panes[0], null]; save(); syncControls(); renderPanel(); });
      qa('.pw-k[data-u]').forEach(x => x.addEventListener('click', ev => {   // Msg 22: the place could not be found
        ev.stopPropagation(); const [nm, j] = x.dataset.u.split(':');
        showUnfoundCard(unfoundText((A()[nm].unfound || [])[+j] || {}, nm === 'mula' ? 'Mūla' : nm === 'dtd' ? MULATIKA : TK()), x);
      }));
      qa('.pw-k[data-d]').forEach(x => x.addEventListener('click', ev => {   // Dhammapāla's Ṭīkā -> its Aṭṭhakathā words
        ev.stopPropagation(); const l = A().dtd.links[+x.dataset.d]; jump(A().id, l.a[0], l.a, A().id !== T.id); if (narrow()) setPanel(null);
      }));
      qa('.pw-k[data-l]').forEach(x => x.addEventListener('click', ev => {
        ev.stopPropagation();
        const l = links()[+x.dataset.l];
        if (l.t === 'm') { scMenu({ kind: 'mula', keys: l.b, l }, x); return; }   // Msg 47: a Mūla word explained in the Aṭṭhakathā: the small menu
        if (T.layer === 'T' && l.t === 't' && l.tw) { jump(T.id, l.tw[0], l.tw, false); }
        else { jump(A().id, l.a[0], l.a, A().id !== T.id); }
        if (narrow()) setPanel(null);
      }));
      qa('.pw-w.has-cm:not([data-l])').forEach(x => x.addEventListener('click', ev => {   // Msg 50: every marked word opens its popup
        if (ev.target.closest('.cm, .mn-i, .fn')) return; const c = x.querySelector('.cm[data-cm]'); if (c && cmOpen(c)) ev.stopPropagation();
      }));
      qa('.pw-w[data-l]:not(.xa)').forEach(x => x.addEventListener('click', ev => {
        ev.stopPropagation();
        const l = links()[+x.dataset.l];
        if (T.layer === 'M') {                                       // Msg 47: main = Mūla Nissaya: to its unit, or to the Aṭṭhakathā
          const u = l.t === 'm' && T.words.find(w => mnKeys(T, w).some(k => l.b.includes(k)));
          if (u) jump(T.id, u.i, [u.i], false); else jump(A().id, l.a[0], l.a);
          if (narrow()) setPanel(null); return;
        }
        if (T.layer === 'A') { flash.nis = l.tw; jump(T.id, l.a[0], l.a, false); }
        else if (l.t === 't' && l.tw) { flash.nis = l.a; jump(T.id, l.tw[0], l.tw, false); }
        else { flash.mula = l.b; S.panelFocus = 'mula'; save(); renderPanel(); return; }
        if (narrow()) setPanel(null);
      }));
      const box = el.querySelector('.pn-b'), sec2 = qa('[data-sec="tika"]')[0];
      qa('.pw-wd[data-dk], .pw-dw[data-dk]').forEach(x => x.addEventListener('click', ev => {   // Msg 32: word mode of the Mūla / Purāṇaṭīkā (Msg 35: .pw-dw = a Purāṇaṭīkā box with its meaning)
        if (ev.target.closest('.pw-k')) return;
        ev.stopPropagation(); showDictCard(x.dataset.dk, x);
      }));
      if (V === 2 && !narrow()) {                                    // Msg 47: every pane scrolls on its own, each to its own place
        const glide = !panelShown;
        qa('.pn-sec').forEach(sec => { const t = sec.querySelector('.pw-k.flash, .pw-w.flash, .pw-fl.flash') || sec.querySelector('.here'); if (t) setTimeout(() => scrollInto(t, sec, glide), 40); });
      } else {
      const tgt = el.querySelector('.pw-k.flash, .pw-w.flash, .pw-fl.flash') || (V === 2 && S.panelFocus === 'tika' && sec2 ? (sec2.querySelector('.here') || sec2) : null) || el.querySelector('.here');
      if (tgt && box) { const glide = !panelShown; setTimeout(() => scrollInto(tgt, box, glide), 40); }
      }
      panelShown = true;
      setTimeout(() => qa('.pw-k.flash, .pw-w.flash, .pw-fl.flash').forEach(x => x.classList.remove('flash')), 2800);
      flash.mula = []; flash.tika = []; flash.nis = []; flash.dtd = [];
    }

    /* ======================= Msg 47 (D15, Jansen 29 Dec 2026): Mūla Nissaya, split sidebar, three columns, Staircase View =======================
       Design: build/review/msg46/plan/index.html Parts 2-3; decisions: build/review/msg41/JANSEN_DECISIONS_261226.md D15.
       - The Mūla Nissaya (layer M) is shown in the Mūla pane where it exists (DN 1 ¶ 1-7); the paragraphs it does not cover yet keep
         the official Burmese translation of the Mūla (D15 plan (3) C).
       - Computer (version 2): the sidebar is split into two panes, one above the other, with a bar between them that can be dragged;
         each pane has its own layer (D15 (4) A, Design 2). "Three columns" (from 1400 px): Mūla Nissaya | Aṭṭhakathā Nissaya |
         Abhinavaṭīkā Nissaya side by side; the side columns follow the main text as it scrolls (follow only, by the link map).
       - Staircase View (D15 (5) C): Mūla -> its Aṭṭhakathā explanations -> their Ṭīkā explanations, indented step by step; every
         point unfolds with a black triangle; long explanations come 15 sentences at a time in their own scroll area. */
    const MN_ED = X => (X && X.edition) || 'Janakābhivaṃsa';
    /* the Burmese of a Mūla Nissaya unit: MoeThi words put in where the Janakābhivaṃsa book gives no meaning (D15: "replacement
       in the main text for missing parts"), marked MT; an [AI: …] correction of a misprint with its AI marks */
    function mnMm(w) {
      let h = esc(w.mm || '');
      mnFills(w).filter(f => f.my).forEach(f => {
        const b = esc(f.before || ''), k = b ? h.indexOf(b) : -1;
        const span = '<span class="mn-fill" title="' + esc(uiT('From the MoeThi Mūla Nissaya, p. {1}.'.replace('{1}', f.page))) + '">' + esc(f.my) + '<sup class="mn-mtk">MT</sup></span> ';
        h = k >= 0 ? h.slice(0, k) + span + h.slice(k) : h + ' ' + span;
      });
      return h.replace(/\[AI: ([^\]]*)\]/g, '<span class="aib">[AI: </span>$1<span class="aib">]</span>');
    }
    // the book's "အမှာ" (remark) unit: its label in place of a Pāḷi word (Burmese readers see the book's own word)
    const mnRemark = () => S.lang === 'mm' ? '<span class="my alt-p ow" title="အမှာ = remark of the author">(အမှာ)</span>' : '<span class="alt-p ow" title="A remark of the author in the book">(remark)</span>';
    const mnAiLine = c => 'The {1} translation of the Mūla Nissaya below was made by the digital assistant directly from the Burmese of the Mūla Nissaya (Janakābhivaṃsa, Mahāgandhayone Sayadaw), not from the Pāḷi. Other possible translations are in the popups ⓘ.'.replace('{1}', langName(c));
    const mnFixture = X => X && X.fixture ? '<div class="mn-fixture">' + esc('TEST FIXTURE: placeholder units, not the text of the book. This build is never published.') + '</div>' : '';
    function mnTop(X) { return mnFixture(X) + (S.lang !== 'none' && S.lang !== 'mm' ? '<div class="ai-all">' + esc(mnAiLine(shownCode())) + '</div>' : ''); }
    const SRC_NAME = s => s === 'moethi' ? 'MoeThi Mūla Nissaya' : s === 'jb' ? 'Janakābhivaṃsa Mūla Nissaya' : s === 'cst' ? 'Chaṭṭha Saṅgāyana Tipiṭaka version 4.0.0.15' : String(s || '');
    // ⓘ: the other readings of a unit (another edition, the Chaṭṭha Saṅgāyana) and its other possible translations
    // a popup text of a unit in the chosen language; else the English in grey; '' in Burmese or Pāḷi only (the Burmese is shown)
    const mnTx = (X, l, k, key) => { if (!l) return ''; const t = (TRL(X, l)[k] || {})[key]; if (t) return '<span class="lg-' + l + '">' + esc(t) + '</span>';
      const e = (TRL(X, 'en')[k] || {})[key]; return e ? fbSpan(esc(e)) : ''; };
    function mnInfoHtml(X, w) {
      const l = S.lang === 'mm' || S.lang === 'none' ? null : S.lang, ae = l ? (TRL(X, l).ae || {}) : {}, aeEn = TRL(X, 'en').ae || {};
      let h = '';
      if (w.src === 'moethi') h += '<dt>Source</dt><dd>' + esc('From the MoeThi Mūla Nissaya, p. {1}.'.replace('{1}', w.page)) + '</dd>';
      if (w.paliSrc === 'cst') h += '<dt>' + esc('Pāḷi line') + '</dt><dd>' + esc('Chaṭṭha Saṅgāyana text; the book gives the Pāḷi word by word inside its explanation.') + '</dd>';
      mnFills(w).forEach((f, j) => {
        const t = mnTx(X, l, 'fp', w.i + '.' + j) || mnTx(X, l, 'fp', String(w.i));   // Msg 50: the word-by-word data keys "fp" by the word number
        h += '<dt>' + esc('From the MoeThi Mūla Nissaya') + '</dt><dd><span class="my">' + esc(f.my || w.mm || '') + '</span>' +
          (t ? '<br>' + t : f.pm ? '<br><span class="my">' + esc(f.pm) + '</span>' : '<br>' + esc('From the MoeThi Mūla Nissaya, p. {1}.'.replace('{1}', f.page))) + '</dd>';
      });
      if (w.cstN && w.cstN.length) w.cstN.forEach((my, j) => {
        const t = mnTx(X, l, 'cn', w.i + '.' + j);
        h += '<dt>Chaṭṭha Saṅgāyana</dt><dd>' + (t ? t : esc('Chaṭṭha Saṅgāyana Tipiṭaka version 4.0.0.15 has:') + ' <span class="' + pcls() + '">' + esc(S.script === 'ro' ? w.cst : PS(w.cst, S.script)) + '</span>' + (my ? ' <span class="my">' + esc(my) + '</span>' : '')) + '</dd>';
      });
      else if (w.cst) h += '<dt>Chaṭṭha Saṅgāyana</dt><dd>' + esc('Chaṭṭha Saṅgāyana Tipiṭaka version 4.0.0.15 has:') + ' <span class="' + pcls() + '">' + esc(S.script === 'ro' ? w.cst : PS(w.cst, S.script)) + '</span></dd>';
      (w.alt || []).forEach((a, j) => {
        const t = ae[w.i + '.' + j] || '', te = aeEn[w.i + '.' + j] || '';
        h += '<dt>' + esc('Another edition') + '</dt><dd>' + esc((a.book_page ? '{1}, p. {2}, has:' : '{1} has:').replace('{1}', SRC_NAME(a.src)).replace('{2}', a.book_page)) +
          (a.my ? ' <span class="my">' + esc(a.my) + '</span>' : '') + (l && (t || te) ? '<br><span class="lg-' + l + '">' + (t ? emph(t) : fbSpan(emph(te))) + '</span>' : '') +
          (a.why ? '<br><small class="muted">' + esc(a.why) + '</small>' : '') + '</dd>';
      });
      if ((w.altEn || []).length && l) h += '<dt>' + esc(uiT('Other possible translations')) + '</dt><dd><ul class="mu-alts">' + w.altEn.map(a => '<li class="lg-en">' + (l === 'en' ? emph(a) : fbSpan(emph(a))) + '</li>').join('') + '</ul></dd>';
      return h;
    }
    function showMnInfo(btn) {
      const X = TEXTS[btn.dataset.mx], w = X && X.words[+btn.dataset.mi]; const pop = $('popup'); if (!w || !pop) return;
      pop.innerHTML = '<button class="x" aria-label="Close">×</button><div class="sc-h">' + esc(uiT('Other readings and translations')) + '</div>' +
        '<div class="mn-info-p ' + pcls() + '">' + esc(pali(w)) + '</div><dl class="mn-info">' + mnInfoHtml(X, w) + '</dl>' +
        '<div class="sc-n">' + esc('The translation in the text follows the Burmese of the Mūla Nissaya (Janakābhivaṃsa).') + '</div>';
      pop.classList.add('show');
      const r = btn.getBoundingClientRect(), pw = Math.min(420, window.innerWidth - 24); pop.style.width = pw + 'px';
      pop.style.left = Math.min(window.innerWidth - pw - 12, Math.max(12, r.left - pw / 2)) + 'px';
      const hgt = pop.offsetHeight; let y = r.bottom + 8; if (y + hgt > window.innerHeight - 8) y = Math.max(8, r.top - hgt - 8); pop.style.top = y + 'px';
      pop.querySelector('.x').onclick = hidePopup;
    }
    document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('.mn-i'); if (b) { ev.stopPropagation(); ev.preventDefault(); showMnInfo(b); } }, true);

    /* ---- the panes of the sidebar ---- */
    const KIND_NAME = k => k === 'mula' ? (MN() ? 'Mūla Nissaya' : 'Mūla') : k === 'att' ? 'Aṭṭhakathā Nissaya' : k === 'abh' ? (TN() && T.layer !== 'T' ? TK() + ' Nissaya' : TK()) : MULATIKA;
    function paneKinds() {
      const a = A(), avail = ['mula', 'att', 'abh', 'dtd'].filter(k => k === 'mula' ? T.layer !== 'M' && !!a.mula : k === 'att' ? T.layer !== 'A' : k === 'abh' ? T.layer !== 'T' : !!a.dtd);
      const P = S.panes || [];
      const def0 = T.layer === 'M' ? 'att' : 'mula', def1 = T.layer === 'T' ? 'att' : (S.tikaPick === 'dtd' && a.dtd) ? 'dtd' : 'abh';
      let k0 = avail.includes(P[0]) ? P[0] : def0, k1 = avail.includes(P[1]) ? P[1] : def1;
      if (!avail.includes(k0)) k0 = avail[0];
      if (k1 === k0 || !avail.includes(k1)) k1 = avail.find(k => k !== k0) || k0;
      return { k: [k0, k1], avail };
    }
    const mnLabel = () => S.lang === 'none' ? 'Pāḷi' : S.lang === 'mm' ? 'Burmese of the book' : 'Translation of the Mūla Nissaya · ' + langName(shownCode()) + ' (AI)';
    function paneSection(kind) {
      LBL.own = LBL.en = LBL.mm = 0;
      const put = (nm, body, X) => { const h = panelHead(nm, X); return h + '<div class="pn-sb">' + (X ? body.replace(/<\/div>$/, '') : body) + '</div>'; };   // Msg 47: nissayaBody ends with one </div> too many
      if (kind === 'mula') {
        const M = MN();
        if (!M || T.layer === 'M') return section('mula');
        const cov = mnCovered(), body = nissayaBody(M).replace(/<\/div>$/, ''), rest = A().mula.paras.filter(p => !cov.has(p.num));
        const head = '<div class="pn-h"><div class="pn-t"><b>Mūla Nissaya</b> <small>' + esc(mnLabel()) + '</small> <span class="notr pn-ed">· ' + esc(MN_ED(M)) + '</span>' +
          (V === 2 ? '' : '<button class="pn-swap" data-mnswap="1" title="Put the Mūla Nissaya in the main window">⇄ Swap with the main text</button>') + '</div>' +   // Msg 50: the dropdowns replace the swap
          (V === 2 ? '<div class="pn-k cm-k">' + cmLegend('M') + '</div></div>' : '<div class="pn-k"><span class="xa-key">marked</span> = explained in the Aṭṭhakathā · click a marked word for the Staircase View</div></div>');
        const restH = rest.length ? '<div class="mn-rest">' + esc('¶ {1}: the Mūla Nissaya does not cover these paragraphs yet; the official Burmese translation of the Mūla is shown.'.replace('{1}', rest.map(p => p.num).join(', '))) + '</div>' + layerHtml('mula', p => !cov.has(p.num)) : '';
        return head + '<div class="pn-sb">' + mnFixture(M) + (S.lang !== 'none' && S.lang !== 'mm' ? '<div class="ai-all">' + esc(mnAiLine(shownCode())) + '</div>' : '') + body + restH + '</div>';
      }
      if (kind === 'dtd') return put('dtd', layerHtml('dtd'));
      if (kind === 'att') return put('tika', nissayaHtml(A()), A());
      const X = TN();
      if (X && T.layer !== 'T') return put('tika', nissayaHtml(X), X);
      if (!A().tika.paras.length) return put('tika', '<p class="pn-none">' + esc('The ' + TK() + ' of this section comes later: first the whole printed book in the Aṭṭhakathā, then its ' + TK() + '.') + '</p>');
      return put('tika', layerHtml('tika'));
    }
    // the chooser stands in place of the pane's title (the title names the same layer)
    const paneSel = (i, k, avail) => { const nm = triOn() ? (i ? 'Right column' : 'Left column') : (i ? 'Lower pane' : 'Upper pane');
      return '<select class="pn-pick" data-pane="' + i + '" title="' + esc(nm + ': choose its layer') + '" aria-label="' + esc(nm + ': choose its layer') + '">' +
        avail.map(a => '<option value="' + a + '"' + (a === k ? ' selected' : '') + '>' + esc(KIND_NAME(a)) + '</option>').join('') + '</select>'; };
    function paneSec(i, pk) {
      const k = pk.k[i], h = paneSection(k), sel = paneSel(i, k, pk.avail);
      const key0 = plainOf((h.match(/<div class="pn-k">([\s\S]*?)<\/div>/) || [])[1] || '');   // Msg 50: the corner legend (pn-k cm-k) is shown, no tooltip   // the key to the marks, as a tooltip of the pane's heading
      const km = key0.match(/^(marked) (=.*)$/), key = km ? uiT(km[1]) + ' ' + uiT(km[2]) : uiT(key0);   // in the interface language: "marked" + "= …" are keys of their own
      const h2 = key ? h.replace('<div class="pn-h">', '<div class="pn-h" title="' + esc(key) + '">') : h;
      return '<section class="pn-sec" data-sec="' + (i ? 'tika' : 'mula') + '" data-kind="' + k + '">' + (h2.includes('<div class="pn-t">') ? h2.replace('<div class="pn-t">', '<div class="pn-t">' + sel) : sel + h2) + '</section>';
    }
    // the bar between the two panes: drag it (or arrow keys on it) to give one pane more room; remembered (S.split, per cent)
    function bindSplit(el) {
      const bar = el.querySelector('.pn-split'), box = el.querySelector('.pn-b.split'); if (!bar || !box) return;
      const set = v => { S.split = Math.max(15, Math.min(85, Math.round(v))); box.style.setProperty('--split', S.split + '%'); bar.setAttribute('aria-valuenow', S.split); };
      bar.setAttribute('aria-valuemin', 15); bar.setAttribute('aria-valuemax', 85); bar.setAttribute('aria-valuenow', S.split || 50);
      bar.addEventListener('pointerdown', e => {
        e.preventDefault(); bar.setPointerCapture(e.pointerId); bar.classList.add('drag');
        const mv = ev => { const r = box.getBoundingClientRect(); set((ev.clientY - r.top) / r.height * 100); };
        const up = () => { bar.classList.remove('drag'); bar.removeEventListener('pointermove', mv); bar.removeEventListener('pointerup', up); save(); };
        bar.addEventListener('pointermove', mv); bar.addEventListener('pointerup', up);
      });
      bar.addEventListener('keydown', e => { if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); e.stopPropagation(); set((S.split || 50) + (e.key === 'ArrowUp' ? -5 : 5)); save(); } });
    }
    /* ---- Three columns (from 1400 px): the left column is a second sidebar on the left of the main text ---- */
    const TRI_MIN = 1400;
    const triOn = () => V === 2 && !!S.tri && window.innerWidth >= TRI_MIN && S.mode === 'reader';
    function triLeft() {
      let l = $('panel-l');
      if (!triOn() || !S.panel) { if (l) l.innerHTML = ''; return null; }
      if (!l) { l = document.createElement('div'); l.dataset.r = 'panel-l'; const m = document.querySelector('main'); m.parentNode.insertBefore(l, m); }
      return l;
    }
    function toMainA() {                                             // from the Mūla Nissaya or the Ṭīkā Nissaya to the Aṭṭhakathā Nissaya, at the place read
      if (T.layer === 'A') return false;
      if (T.layer === 'M') { const ws = aPlace(); jump(A().id, ws[0], ws); return true; }   // Msg 50: aPlace keeps the place the reader came from
      switchLayer('A'); return true;
    }
    /* ---- Msg 50: the layer dropdown of the main text ---- */
    function mainLayers() {                                          // the layers this part can show as the main text
      const a = A(); if (!a) return [];
      return (MN() ? ['M'] : []).concat(['A'], TN() ? ['T'] : []);
    }
    function aPlace() {                                              // the place being read, as Aṭṭhakathā word numbers (the links on the page)
      const pg = T.pages[S.page];
      if (T.layer === 'A') { const w = T.words.find(u => u.page === pg && LM[u.i] && (LM[u.i].m || LM[u.i].t)) || T.words.find(u => u.page === pg); return w ? [w.i] : [0]; }
      if (T.layer === 'M') {
        // the Aṭṭhakathā place the reader came from, while the Mūla words of the page are still the same (a Mūla word is often
        // quoted twice: in an overview and where it is explained; the first quotation alone would move the place back)
        const ks = new Set(T.words.filter(u => u.page === pg).flatMap(u => mnKeys(T, u)));
        const mp = S.mPlace; if (mp && mp.a === A().id && (mp.keys || []).some(k => ks.has(k))) return mp.ws;
        const w = T.words.find(u => u.page === pg && LM[u.i] && LM[u.i].x), x = w && LM[w.i].x; return x ? x.a : [0];
      }
      const ls = links().filter(x => x.t === 't' && x.tw && x.tw.length && ownTN(x, T.id)), l2 = nearest(ls, x => T.words[x.tw[0]].page);
      return l2 ? l2.a : [0];
    }
    function mWordOfKeys(M, keys) {                                  // the Mūla Nissaya word of these Mūla keys, else the next one after them
      const ks = new Set(keys || []); let u = M.words.find(w => mnKeys(M, w).some(k => ks.has(k)));
      if (!u && ks.size) { const k0 = Math.min(...ks); u = M.words.find(w => mnKeys(M, w).some(k => k >= k0)) || M.words.filter(w => mnKeys(M, w).length).pop(); }
      return u || M.words[0];
    }
    // the same mapping the swap buttons used (switchLayer, toMainA, toMainM); from the Mūla Nissaya to the Ṭīkā Nissaya and back through
    // the Aṭṭhakathā words of the place, in one step (one entry in the history)
    function mainTo(l) {
      if (!l || l === T.layer) return;
      const a = A();
      if (l === 'A') { if (T.layer === 'M') toMainA(); else switchLayer('A'); return; }
      if (T.layer === 'A') { if (l === 'T') switchLayer('T'); else toMainM(); return; }
      const p = aPlace()[0];
      if (l === 'T') {
        let best = null, bd = 1e9;
        links().filter(x => x.t === 't' && x.tw && x.tw.length && TEXTS[x.tn || a.tikN]).forEach(x => { const d = Math.abs(x.a[0] - p); if (d < bd) { bd = d; best = x; } });
        if (!best) { toMainA(); switchLayer('T'); return; }
        useTN(best); jump(best.tn || a.tikN, best.tw[0], best.tw); return;
      }
      const M = MN(); if (!M) return;
      const ks = mKeysAt(p), u = mWordOfKeys(M, ks); S.mPlace = { a: a.id, ws: [p], keys: ks }; S.panes = null; jump(M.id, u.i, [u.i]);
    }
    function mKeysAt(p) {                                            // the Mūla words being explained at Aṭṭhakathā word p (the last lemma before it)
      const a = A(); let ml = null;
      (a.links || []).forEach(x => { if (x.t === 'm' && x.a[0] <= p && (!ml || x.a[0] >= ml.a[0])) ml = x; });
      if (!ml) ml = (a.links || []).find(x => x.t === 'm');
      return ml ? ml.b : [];
    }
    function toMainM() {                                             // the Mūla Nissaya into the main window, at the Mūla words of the page read
      const M = MN(); if (!M) return;
      const keys = new Set(); T.words.filter(w => w.page === T.pages[S.page]).forEach(w => (LM[w.i] && LM[w.i].m ? LM[w.i].m.b : []).forEach(k => keys.add(k)));
      const p0 = aPlace(), ks = keys.size ? [...keys] : mKeysAt(p0[0]), u = mWordOfKeys(M, ks);   // Msg 50: a page without a Mūla quotation: the Mūla words it is explaining
      S.mPlace = { a: A().id, ws: p0, keys: ks }; S.panes = null; jump(M.id, u.i, [u.i]);
    }
    function setTri(on) {
      S.tri = !!on;
      if (on) { S.panel = 'both'; S.panes = ['mula', 'abh']; panelShown = false; }
      save();
      if (!(on && toMainA())) render();
    }
    /* ---- the side panes follow the main text (follow only, by the link map; Design 1/2) ---- */
    let followT = 0;
    function followMain() {
      if (!S.panel || narrow() || V !== 2 || S.mode !== 'reader') return;
      const sc = $('scroll'), tx = $('text'); if (!sc || !tx) return;
      const box = sc.getBoundingClientRect();
      const ws = Array.from(tx.querySelectorAll('.w.ml, .w.tl, .w.xa'));
      // the first linked word in view; with none in view (a long note), the last one above it: the place being read
      const w = ws.find(e => { const r = e.getBoundingClientRect(); return r.bottom > box.top + 30 && r.top < box.bottom; }) || ws.filter(e => e.getBoundingClientRect().bottom <= box.top + 30).pop();
      if (!w) return;
      const L = LM[+w.dataset.i] || {}, ids = [L.m, L.t, L.x].filter(Boolean).map(l => l.id); if (!ids.length) return;
      document.querySelectorAll('[data-r="panel"] .pn-sec, [data-r="panel-l"] .pn-sec').forEach(sec => {
        for (const id of ids) {
          const t = sec.querySelector('[data-l="' + id + '"], [data-ls~="' + id + '"]'); if (!t) continue;
          sec.querySelectorAll('.follow').forEach(x => x.classList.remove('follow')); t.classList.add('follow');
          const r = t.getBoundingClientRect(), sr = sec.getBoundingClientRect();
          if (r.top < sr.top + 70 || r.bottom > sr.bottom - 20) scrollInto(t, sec, true);
          break;
        }
      });
    }

    /* ---- the small menu of a Mūla word with Aṭṭhakathā explanations ---- */
    function scMenu(spec, anchor) {
      const pop = $('popup'); if (!pop) return;
      let head, l0;
      if (spec.kind === 'mn') { const X = TEXTS[spec.x], w = X.words[spec.i]; head = esc(pali(w)); l0 = mLinksOfKeys(mnKeys(X, w))[0]; }
      else { const MW = layerWords('mula'); head = esc(spec.keys.map(k => MW[k] ? lw(MW[k].ro, MW[k].my) : '').join(' ')); l0 = spec.l || mLinksOfKeys(spec.keys)[0]; }
      pop.innerHTML = '<button class="x" aria-label="Close">×</button><div class="sc-mh ' + pcls() + '">' + head + '</div><div class="pop-btns sc-menu">' +
        ['word', 'sentence', 'paragraph'].map(s => '<button class="look sc-o" data-scope="' + s + '"><span class="sc-ic" aria-hidden="true">⤷</span> ' + esc('Staircase View: this ' + s) + '</button>').join('') +
        (l0 ? '<button class="look go-am">Find it in the Aṭṭhakathā Nissaya</button>' : '') + '</div>';
      pop.classList.add('show');
      const r = anchor.getBoundingClientRect(), pw = Math.min(330, window.innerWidth - 24); pop.style.width = pw + 'px';
      pop.style.left = Math.min(window.innerWidth - pw - 12, Math.max(12, r.left)) + 'px';
      const hgt = pop.offsetHeight; let y = r.bottom + 8; if (y + hgt > window.innerHeight - 8) y = Math.max(8, r.top - hgt - 8); pop.style.top = y + 'px';
      pop.querySelector('.x').onclick = hidePopup;
      pop.querySelectorAll('.sc-o').forEach(b => b.onclick = () => { hidePopup(); scOpen(spec, b.dataset.scope, anchor); });
      const g = pop.querySelector('.go-am'); if (g) g.onclick = () => { hidePopup(); if (narrow()) setPanel(null); jump(A().id, l0.a[0], l0.a, A().id !== T.id); };
      const f = pop.querySelector('.sc-o'); if (f) f.focus();
    }

    /* ---- Msg 50: a click on a corner mark opens the Staircase View of that link ---- */
    function cmSpec(el) {
      const pos = el.dataset.cm, d = el.dataset;
      if (d.cx) {
        const X = TEXTS[d.cx], w = X && X.words[+d.ci], a = partOf(X); if (!w || !a) return null;
        const c = cornersOf(X, w), ls = c[pos] || []; if (!ls.length) return null;
        if (X.layer === 'M') return ls[0].fn != null ? { kind: 'fn', x: X.id, i: w.i, l: ls[0] } : { kind: 'mn', x: X.id, i: w.i };
        if (X.layer === 'A') return pos === 'bl' ? { kind: 'mula', keys: ls[0].b, l: ls[0] } : { kind: 'aw', x: a.id, ws: [w.i], tls: ls };
        return pos === 'tl' ? { kind: 'mula', keys: ls[0].b, l: ls[0] } : { kind: 'aw', x: a.id, ws: ls[0].a, tls: ls };
      }
      const a = TEXTS[d.ca], nm = d.cn, k = +d.ck; if (!a) return null;
      const c = cornersOfKey(a, nm, k), ls = c[pos] || []; if (!ls.length) return null;
      if (nm === 'mula') return { kind: 'mula', keys: c.tr[0].b, l: c.tr[0] };
      if (pos === 'tl') return { kind: 'mula', keys: ls[0].b, l: ls[0] };
      return nm === 'dtd' ? { kind: 'aw', x: a.id, ws: ls[0].a, tls: [], dls: ls } : { kind: 'aw', x: a.id, ws: ls[0].a, tls: ls };
    }
    function cmOpen(el) {
      const spec = cmSpec(el); if (!spec) return false;
      // the steps open down to the layer the mark points to: an Aṭṭhakathā mark to the Aṭṭhakathā, a Ṭīkā mark to the Ṭīkā
      const pos = el.dataset.cm, deep = pos === 'br' || pos === 'tl' || (pos === 'tr' && el.classList.contains('cm-tk')) ? 'abh' : pos === 'tr' ? 'att' : null;
      hidePopup(); scOpen(spec, 'word', el, deep); return true;
    }
    document.addEventListener('click', ev => { const c = ev.target.closest && ev.target.closest('.cm[data-cm]'); if (c) { ev.stopPropagation(); ev.preventDefault(); cmOpen(c); } }, true);
    document.addEventListener('keydown', ev => { if (ev.key !== 'Enter' && ev.key !== ' ') return; const c = ev.target.closest && ev.target.closest('.cm[data-cm]'); if (c) { ev.stopPropagation(); ev.preventDefault(); cmOpen(c); } }, true);

    /* ---- Staircase View ---- */
    const SC_CHUNK = 15;
    let SCV = null;
    const bySent = X => { if (!X._bs) { X._bs = []; X.words.forEach(w => (X._bs[w.sent] = X._bs[w.sent] || []).push(w)); } return X._bs; };
    const roPali = ro => S.script === 'ro' ? ro : PS(ro, S.script);
    function keySent(L) {                                            // a Pāḷi layer (Mūla, Abhinavaṭīkā, Purāṇaṭīkā): key -> sentence index
      if (!L._ks) { const ks = {}, sents = []; L.paras.forEach(p => p.ss.forEach(s => { sents.push({ s, p }); s.ro.forEach((_, j) => { ks[s.k + j] = sents.length - 1; }); })); L._ks = { ks, sents }; }
      return L._ks;
    }
    function nisSent(X, sid) {                                       // a sentence of a nissaya: the Pāḷi, and the translation (Burmese: the book's meanings)
      const st = X.sentences[sid] || {}, ws = (bySent(X)[sid] || []).filter(w => !w.drop && !isAlt(w, X) && !(bare(w) && !w.mm));
      const p = S.script === 'my' ? ws.map(w => w.pali).join(' ') : roPali(st.pali || ws.map(w => w.roman).join(' '));
      const my = ws.filter(w => w.mm || w.fill).map(w => mmFull(w)).join(' ');
      let t = '';
      if (S.lang === 'mm') t = '<span class="my">' + my + '</span>';
      else if (S.lang !== 'none') { const r = trOf(X, 's', sid, st.en); t = r.t ? (r.fb ? fbSpan(emph(r.t)) : emph(r.t)) : (my ? fbSpan(my, true) : ''); }
      return { p, t };
    }
    function pSent(L, nm, idx) {                                     // a sentence of a Pāḷi layer with its translation (as in the sidebar)
      const s = keySent(L).sents[idx].s, sec = nm === 'mula' ? 'mu' : nm === 'dtd' ? 'd' : 't';
      const p = s.ro.map((ro, j) => lw(ro, s.my[j])).join(' ');
      const own = S.lang === 'mm' ? s.bm : (S.lang === 'en' && s.en) ? s.en : (((TRP(A()) || {})[sec] || {})[s.s] || '');
      const tr = own || (S.lang !== 'mm' ? s.en : ''), fb = !own && !!tr;
      return { p, t: S.lang === 'none' ? '' : tr ? (S.lang === 'mm' ? '<span class="my">' + esc(tr) + '</span>' : fb ? fbSpan(emph(tr)) : emph(tr)) : (s.bm ? fbSpan(esc(s.bm), true) : '') };
    }
    const uniqSorted = xs => [...new Set(xs)].sort((x, y) => x - y);
    const aStarts = a => a._ast || (a._ast = uniqSorted((a.links || []).filter(l => l.t === 'm').map(l => l.a[0])));
    const tStarts = (a, X) => { a._tst = a._tst || {}; return a._tst[X.id] || (a._tst[X.id] = uniqSorted((a.links || []).filter(l => l.t === 't' && l.tw && l.tw.length && (l.tn || a.tikN) === X.id).map(l => l.tw[0]))); };
    const pStarts = (a, nm) => { a._pst = a._pst || {}; return a._pst[nm] || (a._pst[nm] = uniqSorted((nm === 'dtd' ? a.dtd.links : (a.links || []).filter(l => l.t === 't' && l.b && l.b.length)).map(l => l.b[0]))); };
    // an explanation opens at its lemma and runs to the sentence before the next explanation of the same text (build/explains.py)
    function sentRange(X, w0, starts) { const s0 = X.words[w0].sent, nx = starts.find(i => X.words[i] && X.words[i].sent > s0); return [s0, nx != null ? X.words[nx].sent - 1 : X.sentences.length - 1]; }
    function pRange(L, k0, starts) { const ks = keySent(L), i0 = ks.ks[k0], nx = starts.find(k => ks.ks[k] > i0); return [i0, nx != null ? ks.ks[nx] - 1 : ks.sents.length - 1]; }
    const scLayName = n => n.lay === 'abh' ? TK() + (n.nis ? ' Nissaya' : '') : n.lay === 'att' ? 'Aṭṭhakathā Nissaya' : n.lay === 'mn' ? 'Mūla Nissaya' : n.lay === 'pur' ? MULATIKA : 'Mūla';
    const scGoA = (X, l) => () => { jump(X.id, l.a[0], l.a); };
    function attNode(a, l) {
      const [s0, s1] = sentRange(a, l.a[0], aStarts(a)), bs = bySent(a);
      const lo = ((bs[s0] || [])[0] || { i: l.a[0] }).i, hi = ((bs[s1] || []).slice(-1)[0] || { i: l.a[l.a.length - 1] }).i;
      return { key: 'a' + a.id + '.' + s0, lay: 'att', X: a, lemTxt: l.a.map(i => pali(a.words[i])).join(' '), n: s1 - s0 + 1, sent: j => nisSent(a, s0 + j), go: scGoA(a, l), kidsF: () => tikaNodes(a, lo, hi) };
    }
    // the Ṭīkā explanations (Abhinavaṭīkā Nissaya or Pāḷi, and the Purāṇaṭīkā) of the Aṭṭhakathā words lo..hi
    function tikaNodes(a, lo, hi) { return tikaNodesOf(a, (a.links || []).filter(l => l.t === 't' && l.a[0] >= lo && l.a[0] <= hi), a.dtd ? a.dtd.links.filter(d => d.a[0] >= lo && d.a[0] <= hi) : []); }
    function tikaNodesOf(a, tls, dls) {                              // Msg 50: also for the links of one word (a corner mark)
      const out = [], seen = new Set(), on = l => l.a.map(i => pali(a.words[i])).join(' ');
      tls.forEach(l => {
        const X = l.tw && l.tw.length ? TEXTS[l.tn || a.tikN] : null;
        if (X && X.words[l.tw[0]]) {
          const [s0, s1] = sentRange(X, l.tw[0], tStarts(a, X)), key = 't' + X.id + '.' + s0; if (seen.has(key)) return; seen.add(key);
          out.push({ key, lay: 'abh', nis: true, X, at: l.a[0], on: on(l), lemTxt: l.tw.map(i => pali(X.words[i])).join(' '), n: s1 - s0 + 1, sent: j => nisSent(X, s0 + j), go: () => { useTN(l); jump(X.id, l.tw[0], l.tw); } });
        } else if (a.tika && a.tika.paras.length && l.b && l.b.length && keySent(a.tika).ks[l.b[0]] != null) {
          const L = a.tika, [i0, i1] = pRange(L, l.b[0], pStarts(a, 'tika')), key = 'p' + a.id + '.' + i0; if (seen.has(key)) return; seen.add(key);
          const s = keySent(L).sents[i0].s;
          out.push({ key, lay: 'abh', X: a, at: l.a[0], on: on(l), lemTxt: l.b.map(k => lw(s.ro[k - s.k] || '', s.my[k - s.k])).join(' '), n: i1 - i0 + 1, sent: j => pSent(L, 'tika', i0 + j), go: () => { flash.tika = l.b; S.tikaPick = 'abh'; panelShown = false; setPanel('both', 'tika'); } });
        }
      });
      if (a.dtd) dls.filter(d => keySent(a.dtd).ks[d.b[0]] != null).forEach(d => {
        const L = a.dtd, [i0, i1] = pRange(L, d.b[0], pStarts(a, 'dtd')), key = 'd' + a.id + '.' + i0; if (seen.has(key)) return; seen.add(key);
        const s = keySent(L).sents[i0].s;
        out.push({ key, lay: 'pur', X: a, at: d.a[0], on: on(d), lemTxt: d.b.map(k => lw(s.ro[k - s.k] || '', s.my[k - s.k])).join(' '), n: i1 - i0 + 1, sent: j => pSent(L, 'dtd', i0 + j), go: () => { S.tikaPick = 'dtd'; flash.dtd = d.b; panelShown = false; setPanel('both', 'tika'); } });
      });
      return out.sort((x, y) => x.at - y.at || (x.lay === 'pur') - (y.lay === 'pur'));
    }
    function attNodes(ls) { const a = A(), seen = new Set(); return ls.map(l => attNode(a, l)).filter(n => !seen.has(n.key) && seen.add(n.key)); }
    function mulaRoot(keys) {
      const L = A().mula, ks = keySent(L), idx = ks.ks[keys[0]], MW = layerWords('mula');
      return { key: 'm' + keys.join('-'), lay: 'mula', X: A(), lemTxt: keys.map(k => MW[k] ? lw(MW[k].ro, MW[k].my) : '').join(' '), n: 1, sent: () => pSent(L, 'mula', idx),
        go: () => { if (T.layer === 'M') toMainA(); showInMula({ b: keys }); }, kidsF: () => attNodes(mLinksOfKeys(keys)) };
    }
    function mnRoot(X, w) {
      return { key: 'u' + X.id + '.' + w.i, lay: 'mn', X, lemTxt: pali(w), n: 1,
        sent: () => ({ p: pali(w), t: S.lang === 'none' ? '' : S.lang === 'mm' ? '<span class="my">' + mmFull(w) + '</span>' : wordTr(X, w) }),
        go: () => jump(X.id, w.i, [w.i]), kidsF: () => attNodes(mLinksOfKeys(mnKeys(X, w))) };
    }
    /* Msg 50: an Aṭṭhakathā word (or words) with its Ṭīkā explanations: the Staircase View of a corner mark that is not under a
       Mūla word (an Aṭṭhakathā word explained in the Ṭīkā; a Ṭīkā word explaining an Aṭṭhakathā word that quotes no Mūla) */
    function awRoot(a, ws, tls, dls) {
      return { key: 'w' + a.id + '.' + ws.join('-'), lay: 'att', X: a, lemTxt: ws.map(i => pali(a.words[i])).join(' '), n: 1,
        sent: () => nisSent(a, a.words[ws[0]].sent), go: () => jump(a.id, ws[0], ws), kidsF: () => tikaNodesOf(a, tls || tOfA(a, ws), dls || []) };
    }
    // Msg 50: an Aṭṭhakathā Nissaya footnote as a step of the Staircase View (the explanation of a Mūla Nissaya heading)
    function fnNode(l) {
      const a = TEXTS[l.tn], f = (a.footnotes || []).find(x => x.k === String(l.fn)), k = String(l.fn);
      const tx = () => { if (S.lang === 'none') return ''; if (S.lang === 'mm') return '<span class="my">' + esc(f.mm || '') + '</span>';
        const t = (TRL(a, S.lang).f || {})[k]; if (t) return '<span class="lg-' + S.lang + '">' + esc(t) + '</span>';
        const e = (TRL(a, 'en').f || {})[k]; return e ? fbSpan(esc(e)) : '<span class="my">' + esc(f.mm || '') + '</span>'; };
      const hd = String(f.head || '').replace(/^\{/, '').trim();       // the footnote's own heading, {အဗ္ဘန္တရနိဒါန်း
      return { key: 'f' + a.id + '.' + k, lay: 'att', X: a, lemTxt: hd || (l.a || []).map(i => pali(a.words[i])).join(' '), n: 1,
        sent: () => ({ p: '', t: tx() }), go: () => jump(a.id, l.a[0], l.a) };
    }
    function scRoots(spec, scope) {
      if (spec.kind === 'aw') { const a = TEXTS[spec.x]; return [awRoot(a, spec.ws, spec.tls, spec.dls)]; }
      if (spec.kind === 'fn') { const X = TEXTS[spec.x], r = mnRoot(X, X.words[spec.i]); r.kidsF = () => [fnNode(spec.l)]; return [r]; }
      if (spec.kind === 'mn') {
        const X = TEXTS[spec.x], w = X.words[spec.i];
        const ws = scope === 'word' ? [w] : X.words.filter(u => scope === 'sentence' ? u.sent === w.sent : u.para === w.para);
        return ws.filter(u => mLinksOfKeys(mnKeys(X, u)).length).map(u => mnRoot(X, u));
      }
      if (scope === 'word') return [mulaRoot(spec.keys)];
      const ks = keySent(A().mula), idx = ks.ks[spec.keys[0]], cur = ks.sents[idx], keys = [];
      ks.sents.forEach((x, j) => { if (scope === 'sentence' ? j === idx : x.p === cur.p) x.s.ro.forEach((_, q) => keys.push(x.s.k + q)); });
      const groups = new Map(); mLinksOfKeys(keys).forEach(l => { const b = l.b.filter(k => keys.includes(k)); if (b.length && !groups.has(b.join('-'))) groups.set(b.join('-'), b); });
      return [...groups.values()].sort((x, y) => x[0] - y[0]).map(mulaRoot);
    }
    const scKids = n => n.kids || (n.kids = n.kidsF ? n.kidsF() : []);
    const plainOf = h => { const d = document.createElement('div'); d.innerHTML = h || ''; return d.textContent.replace(/\s+/g, ' ').trim(); };
    function scNodeHtml(n, path, depth) {
      n.path = path.concat([[scLayName(n), n.lemTxt]]);
      n.id = 'sc' + (SCV.seq++); SCV.nodes[n.id] = n;
      const open = SCV.open.has(n.key), kids = scKids(n), sh = SCV.kshown[n.key] || SC_CHUNK;
      const head = '<div class="sc-row"><button type="button" class="sc-tri" aria-expanded="' + open + '" aria-controls="' + n.id + '-b" title="Unfold the full explanation">' + (open ? '▼' : '▶') + '</button>' +
        '<div class="sc-hd"><span class="sc-lay">' + esc(scLayName(n)) + '</span> <span class="sc-lem ' + pcls() + '">' + esc(n.lemTxt) + '</span>' +
        (n.on ? ' <span class="sc-on">' + esc('on the Aṭṭhakathā words') + ' <span class="' + pcls() + '">' + esc(n.on) + '</span></span>' : '') +
        (n.n > 1 ? ' <span class="sc-cnt">' + esc('{1} sentences'.replace('{1}', n.n)) + '</span>' : '') +
        (n.go ? '<button type="button" class="sc-go" title="Close the Staircase View and open this place in the text">➜ open in the text</button>' : '') +
        '<div class="sc-prev notr ' + tcls() + '"' + (open ? ' hidden' : '') + '>' + esc(n.n ? plainOf(n.sent(0).t) || n.sent(0).p : '') + '</div></div></div>';
      const body = '<div class="sc-b" id="' + n.id + '-b"' + (open ? '' : ' hidden') + '>' + (open ? scBody(n) : '') + '</div>';
      const kh = kids.length ? '<div class="sc-kids">' + kids.slice(0, sh).map(k => scNodeHtml(k, n.path, depth + 1)).join('') +
        (kids.length > sh ? '<button type="button" class="sc-kmore" data-k="' + esc(n.key) + '">' + esc('Show the next {1} explanations ({2}–{3} of {4})'.replace('{1}', Math.min(SC_CHUNK, kids.length - sh)).replace('{2}', sh + 1).replace('{3}', Math.min(sh + SC_CHUNK, kids.length)).replace('{4}', kids.length)) + '</button>' : '') + '</div>' : '';
      return '<div class="sc-n L-' + n.lay + '" data-n="' + n.id + '" data-cnt="' + n.n + '" data-depth="' + depth + '">' + head + body + kh + '</div>';
    }
    function scBody(n) {
      const m = Math.min(SCV.shown[n.key] || SC_CHUNK, n.n);
      let h = '<ol class="sc-ss notr">';
      for (let j = 0; j < m; j++) { const x = n.sent(j); h += '<li>' + (showPP() && x.p ? '<div class="sc-p ' + pcls() + '">' + esc(x.p) + '</div>' : '') + (x.t ? '<div class="sc-t ' + tcls() + '">' + x.t + '</div>' : '') + '</li>'; }
      h += '</ol>';
      if (n.n > m) h += '<button type="button" class="sc-more">' + esc('Show the next {1} ({2}–{3} of {4})'.replace('{1}', Math.min(SC_CHUNK, n.n - m)).replace('{2}', m + 1).replace('{3}', Math.min(m + SC_CHUNK, n.n)).replace('{4}', n.n)) + '</button>';
      return h;
    }
    function scShell() {
      let w = $('stair'); if (w) return w;
      document.body.insertAdjacentHTML('beforeend', '<div class="sc-wrap" data-r="stair" hidden><div class="sc-card" role="dialog" aria-modal="true" aria-labelledby="sc-title">' +
        '<div class="sc-top"><button type="button" class="sc-back" data-sc="close">← Back</button><b id="sc-title">Staircase View</b><span class="sc-what"></span><span class="sc-gap"></span>' +
        '<button type="button" class="sc-btn" data-sc="unfold">Unfold all</button><button type="button" class="sc-btn" data-sc="fold">Fold all</button>' +
        '<button type="button" class="sc-btn sc-maxb" data-sc="max" title="Maximise" aria-pressed="false">⤢</button><button type="button" class="sc-x" data-sc="close" aria-label="Close">×</button></div>' +
        '<nav class="sc-crumb" aria-label="Where you are in the Staircase View"></nav><div class="sc-body" tabindex="-1"></div></div></div>');
      w = $('stair');
      const body = w.querySelector('.sc-body');
      w.addEventListener('click', e => {
        if (e.target === w) { scClose(); return; }
        const c = e.target.closest('[data-sc]'); if (c) { const k = c.dataset.sc;
          if (k === 'close') scClose(); else if (k === 'max') { const on = w.querySelector('.sc-card').classList.toggle('max'); c.setAttribute('aria-pressed', on); c.title = on ? 'Restore' : 'Maximise'; }
          else { SCV.open = new Set(); if (k === 'unfold') Object.values(SCV.nodes).forEach(n => SCV.open.add(n.key)); scRender(true); }
          return; }
        const card = e.target.closest('.sc-n'); if (!card) return; const n = SCV.nodes[card.dataset.n];
        if (e.target.closest('.sc-kmore')) { SCV.kshown[n.key] = (SCV.kshown[n.key] || SC_CHUNK) + SC_CHUNK; scRender(true); return; }
        if (e.target.closest('.sc-more') && e.target.closest('.sc-n') === card) { const b = card.querySelector(':scope > .sc-b'), st = b.scrollTop; SCV.shown[n.key] = (SCV.shown[n.key] || SC_CHUNK) + SC_CHUNK; b.innerHTML = scBody(n); b.scrollTop = st; const li = b.querySelectorAll('li')[(SCV.shown[n.key] - SC_CHUNK)]; if (li) scrollInto(li, b, true); (b.querySelector('.sc-more') || card.querySelector('.sc-tri')).focus({ preventScroll: true }); return; }
        if (e.target.closest('.sc-go')) { scClose(true); n.go(); return; }
        if (e.target.closest('.sc-tri')) scToggle(card, n);
      });
      w.addEventListener('keydown', e => {
        if (e.key === 'Escape') { e.stopPropagation(); scClose(); return; }
        if (e.key === 'Tab') {                                       // focus stays inside the dialog
          const f = Array.from(w.querySelectorAll('button:not([hidden]), [tabindex="-1"].sc-body')).filter(x => x.offsetParent !== null); if (!f.length) return;
          const i = f.indexOf(document.activeElement);
          if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
        }
        e.stopPropagation();                                         // the arrow keys do not turn the page behind the dialog
      });
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && !w.hidden) { e.stopPropagation(); scClose(); } });   // Esc also when the focus has left the dialog
      let raf = 0; body.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; scCrumb(); }); }, { passive: true });
      return w;
    }
    function scToggle(card, n) {
      const on = !SCV.open.has(n.key); if (on) SCV.open.add(n.key); else SCV.open.delete(n.key);
      const tri = card.querySelector(':scope > .sc-row .sc-tri'), b = card.querySelector(':scope > .sc-b'), pv = card.querySelector(':scope > .sc-row .sc-prev');
      tri.setAttribute('aria-expanded', on); tri.textContent = on ? '▼' : '▶'; if (pv) pv.hidden = on;
      b.hidden = !on; b.innerHTML = on ? scBody(n) : '';
      scCrumb(n);
    }
    function scCrumb(n) {
      const w = $('stair'); if (!w || !SCV) return;
      if (!n) { const top = w.querySelector('.sc-body').getBoundingClientRect().top + 6; let best = null;
        w.querySelectorAll('.sc-n').forEach(c => { if (c.getBoundingClientRect().top <= top) best = c; }); n = SCV.nodes[(best || w.querySelector('.sc-n') || {}).dataset ? (best || w.querySelector('.sc-n')).dataset.n : ''] || null; }
      const cr = w.querySelector('.sc-crumb'); if (!n) { cr.innerHTML = ''; return; }
      cr.innerHTML = n.path.map(([ly, t]) => '<span class="sc-ci"><span class="sc-cl">' + esc(ly) + '</span> <span class="notr ' + pcls() + '">' + esc(t.length > 44 ? t.slice(0, 42) + '…' : t) + '</span></span>').join('<span class="sc-sep" aria-hidden="true"> › </span>');
    }
    function scRender(keep) {
      const w = scShell(), body = w.querySelector('.sc-body'), st = keep ? body.scrollTop : 0;
      SCV.nodes = {}; SCV.seq = 0;
      w.querySelector('.sc-what').innerHTML = SCV.what ? '· <span>' + esc(SCV.what) + '</span>' : '';
      body.innerHTML = SCV.roots.length ? '<div class="sc-tree">' + SCV.roots.map(r => scNodeHtml(r, [], 0)).join('') + '</div>'
        : '<p class="sc-none">' + esc('No Aṭṭhakathā explanation of these words is linked yet.') + '</p>';
      body.scrollTop = st; scCrumb();
    }
    function scNeed() {                                              // the translations of every text in the tree, loaded only now (Msg 47)
      const seen = new Set(), walk = n => { if (n.X) seen.add(n.X); scKids(n).forEach(walk); };
      SCV.roots.forEach(walk); [A(), MN()].forEach(X => X && seen.add(X));
      seen.forEach(X => ensureTr(X, () => { if (SCV && $('stair') && !$('stair').hidden) scRender(true); }));
    }
    function ensureTr(X, done) {
      if (!X || !X.tr || !isAI()) return;
      [S.lang, 'en'].filter((l, j, a) => a.indexOf(l) === j && (X.langs || []).includes(l)).forEach(l => {
        const t = (window.NISSAYA_TR || {})[X.id]; if (t && t[l]) return;
        const id = 'tr-' + X.id + '-' + l; let sc = document.getElementById(id);
        if (sc) { if (done) sc.addEventListener('load', done); return; }
        sc = document.createElement('script'); sc.id = id; sc.src = 'data/' + X.tr + '.' + l + '.js'; sc.onload = () => { render(); if (done) done(); }; document.head.appendChild(sc);
      });
    }
    function scOpen(spec, scope, anchor, deep) {
      const what = { word: 'this word', sentence: 'this sentence', paragraph: 'this paragraph' }[scope] || '';
      SCV = { spec, scope, what, roots: scRoots(spec, scope), open: new Set(), shown: {}, kshown: {}, nodes: {}, seq: 0, back: anchor || document.activeElement };
      if (scope === 'word') SCV.roots.forEach(r => SCV.open.add(r.key));   // one word: its own text is open at once
      // Msg 50: a corner mark pointing to the Ṭīkā opens the steps down to the Ṭīkā explanations (deep = their layer: 'abh')
      if (deep) { const walk = (n, d) => { if (d > 3) return; const ks = scKids(n); if (ks.some(k => k.lay === deep || scKids(k).some(g => g.lay === deep))) { SCV.open.add(n.key); ks.forEach(k => walk(k, d + 1)); } else if (n.lay === deep) SCV.open.add(n.key); }; SCV.roots.forEach(r => walk(r, 0)); }
      scShow();
    }
    function scShow() {
      const w = scShell(); w.querySelector('.sc-card').classList.toggle('phone', narrow());
      scNeed(); scRender(false); w.hidden = false; document.body.classList.add('sc-open'); scCrumb();
      const f = w.querySelector('.sc-tri') || w.querySelector('.sc-x'); if (f) f.focus();
    }
    function scClose(leaving) {
      const w = $('stair'); if (!w || w.hidden) return;
      w.hidden = true; document.body.classList.remove('sc-open');
      const b = SCV && SCV.back; if (!leaving && b && b.focus && document.contains(b)) try { b.focus(); } catch (e) {}
    }
    // tests and the help: the longest explanations of the parts in the reader, and a model of one's own (build/tests/staircase_test.js)
    function scLongest() {
      let att = null, abh = null;
      Object.values(TEXTS).filter(a => a.layer === 'A' && a.mula && a.mula.paras.length).forEach(a => {
        const st = aStarts(a), mls = (a.links || []).filter(l => l.t === 'm');
        mls.forEach(l => { const [s0, s1] = sentRange(a, l.a[0], st), n = s1 - s0 + 1; if (!att || n > att.n) att = { part: a.id, keys: l.b, n, link: l.id }; });
        (a.links || []).filter(l => l.t === 't' && l.tw && l.tw.length && TEXTS[l.tn || a.tikN]).forEach(l => {
          const X = TEXTS[l.tn || a.tikN]; if (!X.words[l.tw[0]]) return; const [s0, s1] = sentRange(X, l.tw[0], tStarts(a, X)), n = s1 - s0 + 1;
          if (!abh || n > abh.n) { const ml = mls.filter(m => m.a[0] <= l.a[0]).pop(); if (ml) abh = { part: a.id, keys: ml.b, n, link: l.id, tn: X.id }; }
        });
      });
      return { att, abh };
    }
    window.NissayaStaircase = {
      open: (spec, scope) => { if (spec.part && spec.part !== A().id) { S.text = spec.part; T = TEXTS[spec.part]; S.page = 0; S.mode = 'reader'; save(); render(); } scOpen(spec, scope || 'word'); },
      openModel: m => { SCV = { spec: null, scope: 'model', what: m.what || '', roots: m.roots, open: new Set(m.open || []), shown: {}, kshown: {}, nodes: {}, seq: 0 }; scShow(); },
      close: () => scClose(), longest: scLongest, state: () => SCV, chunk: SC_CHUNK
    };

    /* ---------------- word popup ---------------- */
    let lastTap = { i: -1, t: 0 };
    // the first sidebar choice of the word box, in its order: Mūla, then Ṭīkā (Nissaya), then Aṭṭhakathā Nissaya
    function quickSide(i) {
      const L = LM[i] || {};
      if (L.x && T.layer === 'M') { hidePopup(); S.panes = ['att', null]; flash.nis = L.x.a; panelShown = false; setPanel('both'); return true; }   // Msg 47
      if (L.m) { hidePopup(); showInMula(L.m); return true; }
      if (L.t && T.layer === 'A') { hidePopup(); useTN(L.t); if (TN() && L.t.tw) { flash.nis = L.t.tw; setPanel(V === 2 ? 'both' : 'tika', 'tika'); } else openInTika(L.t); return true; }
      if (L.t && T.layer === 'T') { hidePopup(); flash.nis = L.t.a; setPanel(V === 2 ? 'both' : 'tika', 'tika'); return true; }
      return false;
    }
    function showPopup(i, anchor) {
      const pop = $('popup'); if (!pop) return;
      const w = T.words[i], P = T.paragraphs[w.para], n = w.n || {}, L = LM[i] || {};
      lastWord = i;
      const notes = [];                                              // only what the marks on the word mean; notes stand below the paragraph
      const showMm = S.lang === 'mm' || !isAI(), F = w.fill;
      if (F && F.by === 'tail' && w.cut) notes.push(showMm ? 'The book prints only the beginning of this meaning; the digital assistant completed its end, [AI: …].' : '※ The book prints only the beginning of this word’s Burmese meaning; the digital assistant completed it.');
      if (F && F.by === 'ai' && w.cut) notes.push(showMm ? 'The book prints only the ending of this meaning; the digital assistant completed it, [AI: …].' : '※ The book prints only the ending of this word’s Burmese meaning; the digital assistant completed it.');
      else if (w.cut && !F) notes.push('The book prints only the ending of this meaning (‥); the full meaning is the one given earlier.');
      if (F && F.by === 't' && showMm) notes.push(F.s ? 'The book prints only the ending of this meaning; the part in brackets ( ) was completed by the typists with the meaning given to this Pāḷi word earlier in the text.' : 'The book abbreviates this meaning; the typists completed it with the meaning given to this Pāḷi word earlier in the text.');
      if (n.paren) notes.push('The book prints this word in brackets.');
      if (n.orig) notes.push(esc('Original book:') + ' <span class="my">' + esc(n.orig) + '</span>');            // Msg 19: a corrected spelling
      if (n.origPali) notes.push(esc('Original book (Pāḷi):') + ' <span class="my">' + esc(n.origPali) + '</span>');
      altsOf(w).forEach(x => {                                       // 22 Dec 2026: a second meaning (ဝါ / တစ်နည်း) shares this box; its own corrections show here too
        const m = x.n || {};
        if (m.orig && m.orig !== n.orig) notes.push(esc('Original book:') + ' <span class="my">' + esc(m.orig) + '</span>');
        if (m.origPali && m.origPali !== n.origPali) notes.push(esc('Original book (Pāḷi):') + ' <span class="my">' + esc(m.origPali) + '</span>');
      });
      [w].concat(altsOf(w)).forEach(x => { const h = aiNote(x); if (h) notes.push(h); });   // Msg 21: AI notes in the popup, in every language
      const nn = notesOf(w).concat(...altsOf(w).map(notesOf)).filter(x => noteNum[x.k]).map(x => noteNum[x.k]);
      if (nn.length) notes.push((nn.length === 1 ? 'Please read note {1} below the paragraph.' : 'Please read notes {1} below the paragraph.').replace('{1}', nn.join(', ')));
      const lp = [...new Set((T.footnotes || []).filter(f => (f.w === w.i || f.about === w.i) && f.page !== w.page).map(f => f.page))].sort((a, b) => a - b);
      if (lp.length) notes.push('More notes on this word are printed on p. {1}.'.replace('{1}', lp.join(', ')));
      if (n.spell) { const se = isAI() ? (spEn(T, w) || enNote(T, 'sp', w.i)) : ''; notes.push('<span>Spelling note of the typists:</span> <span class="my">' + esc(n.spell) + '</span>' + (se ? ' <span class="lg-' + S.lang + '">(' + esc(se) + ')</span>' : '')); }
      let ai = '';
      if (w.fix) ai = '<div class="ai"><div class="ai-h">Suggestion of the digital assistant <small>(Claude, compared with the printed book; not yet checked by a person)</small></div>' +
        (w.fix.pali ? '<div><span class="k">Pāḷi</span> <span class="my p">' + esc(w.fix.pali) + '</span></div>' : '') + (w.fix.mm ? '<div><span class="k">Burmese</span> <span class="my t">' + esc(w.fix.mm) + '</span></div>' : '') +
        '<div class="why">' + esc(w.fix.why || '') + '</div></div>';
      const btn = [];
      /* Msg 47 (D15 (5) C): a Mūla Nissaya unit explained in the Aṭṭhakathā: the Staircase View (word, sentence, paragraph) and the
         Aṭṭhakathā Nissaya beside the text or in the main window; an Aṭṭhakathā word that quotes the Mūla: its Staircase View */
      if (T.layer === 'M' && L.x) btn.push(['word', 'sentence', 'paragraph'].map(s => '<button class="look sc-o" data-scope="' + s + '"><span class="sc-ic" aria-hidden="true">⤷</span> ' + esc('Staircase View: this ' + s) + '</button>').join('') +
        '<button class="look go-as" title="Open the Aṭṭhakathā Nissaya in the sidebar, at its explanation; the text stays">' + (narrow() ? 'Aṭṭhakathā Nissaya Panel' : 'Aṭṭhakathā Nissaya Sidebar') + '</button><button class="look go-aa" title="Read the Aṭṭhakathā Nissaya in the main screen; Back returns here">Aṭṭhakathā Nissaya Screen →</button>');
      if (T.layer === 'A' && L.m) btn.push('<button class="look sc-m"><span class="sc-ic" aria-hidden="true">⤷</span> Staircase View of this Mūla word</button>');
      if (L.m) btn.push('<button class="look go-m" title="Open the Mūla in the sidebar, at this word">' + (narrow() ? 'Mūla Panel' : 'Mūla Sidebar') + '</button>');
      if (L.t && T.layer === 'A') btn.push(TN() && L.t.tw
        ? '<button class="look go-ts" title="Open the ' + TK() + ' Nissaya in the sidebar, at its explanation; the text stays">' + TK() + (narrow() ? ' Nissaya Panel' : ' Nissaya Sidebar') + '</button><button class="look go-t" title="Read the ' + TK() + ' Nissaya in the main screen; Back returns here">' + TK() + ' Nissaya Screen →</button>'
        : '<button class="look go-t" title="Open the ' + TK() + ' in the sidebar, at its explanation">' + TK() + (narrow() ? ' Panel' : ' Sidebar') + '</button>');
      if (L.d && T.layer === 'A') btn.push('<button class="look go-d" title="Open Ācariya Dhammapāla’s ' + MULATIKA + ' in the sidebar, at its explanation">' + MULATIKA + (narrow() ? ' Panel' : ' Sidebar') + '</button>');   // Msg 21: DNTD like the Mūla
      if (L.t && T.layer === 'T') btn.push('<button class="look go-tp" title="Open the Aṭṭhakathā Nissaya in the sidebar, at this word">' + (narrow() ? 'Aṭṭhakathā Nissaya Panel' : 'Aṭṭhakathā Nissaya Sidebar') + '</button><button class="look go-a" title="Read the Aṭṭhakathā Nissaya in the main screen">← Aṭṭhakathā Nissaya Screen</button>');
      if (L.u && !L.m && !L.t) btn.push('<div class="unfound">' + esc(unfoundText(L.u, T.layer === 'A' ? 'Aṭṭhakathā' : TK())) + '</div>');   // Msg 22
      const rep = reportUnits(w).map(u => '<button class="look report" data-rep="' + u + '">Report a problem with this ' + u + '</button>').join('');
      pop.innerHTML = '<button class="x" aria-label="Close">×</button>' +
        '<div class="pp my">' + esc(w.pali) + '</div><div class="pr">' + esc(w.roman) + '</div>' + (S.script !== 'my' && S.script !== 'ro' ? '<div class="pr ' + pcls().slice(2) + '">' + esc(pali(w)) + '</div>' : '') +
        '<dl>' + (S.lang === 'mm' || !isAI() ? '<dt>Burmese</dt><dd class="my">' + (w.mm || w.fill ? (w.add ? '[AI: ' + esc(w.mm) + ']' : mmOf(w)) : '—') + '</dd>' : '') +     // Burmese only when Burmese is the reading language
        (() => { if (!isAI()) return ''; const e = wEn(T, w); return '<dt>' + flag(S.lang) + ' ' + esc(langName(S.lang)) + '</dt><dd class="lg-' + S.lang + '">' + (e ? fillMark(w) + emph(e) + ' <small class="muted">(AI)</small>' : fbSpan(esc(mmMain(w) || '—'), true)) + '</dd>' +
            /* Msg 20 (Jansen's (1b)): where the nissaya gives a meaning shaped by its context, the translation follows the
               nissaya and a more literal translation of the Pali word stands here */
            (() => { const l = (TRL(T, S.lang).l || {})[w.i]; return l ? '<dt>More literal translation</dt><dd class="lg-' + S.lang + '">' + emph(l) + ' <small class="muted">(AI)</small></dd>' : ''; })(); })() +
        (() => {                                                       // a Ṭīkā quotation, split: buddhopītiādiṃ = buddhopi + iti + ādiṃ
          if (T.layer !== 'T' || !L.t || !L.t.q) return '';
          const word = L.t.q.split('+')[0], parts = [word, 'iti'].concat(L.t.ref ? ['ādiṃ'] : []);
          return '<dt>Split</dt><dd><b>' + esc(parts.join(' + ')) + '</b>: the ' + TK() + ' quotes ' + (L.t.ref ? 'the Aṭṭhakathā words beginning with “' + esc(word) + '” and explains that passage.' : 'the Aṭṭhakathā word “' + esc(word) + '” and explains it.') + '</dd>';
        })() +
        (() => {                                                       // the other meanings (ဝါ) of this word, in the reader's language
          const al = isAlt(w) ? [] : altsOf(w), vs = varsOf(w); if (!al.length && !vs.length) return '';
          const one = a => S.lang === 'mm' || !isAI() ? '<span class="my">' + mmFull(a) + '</span>' : (wEn(T, a) ? fillMark(a) + emph(wEn(T, a)) : '<span class="my">' + mmFull(a) + '</span>');
          let k = 0;
          return (al.length ? '<dt>Other meanings</dt><dd>' + al.map(a => '<span class="alt-ast">' + stars(++k) + '</span> ' + one(a)).join('<br>') + '</dd>' : '') +
            (vs.length ? '<dt>Other readings</dt><dd>' + vs.map(v => '<span class="alt-ast">' + stars(++k) + '</span> <span class="' + pcls() + '">' + esc(S.script === 'my' && v.my ? v.my : (v.r || v)) + '</span>' + (v.src ? ' <small class="muted">' + esc('(' + v.src + ')') + '</small>' : '')).join('<br>') + '</dd>' : '');
        })() +
        (notes.length ? '<dt>About this word</dt><dd>' + notes.join('<br>') + '</dd>' : '') + (T.layer === 'M' ? mnInfoHtml(T, w) : '') +
        '<dt>Where</dt><dd>p. ' + w.page + ' · ' + (P.num ? '¶ ' + P.num : 'paragraph') + ' · sentence ' + (w.sent + 1) + '</dd></dl>' + ai +
        '<div class="pop-btns">' + btn.join('') + '<button class="look dict">Look up in the dictionary</button>' + rep + '</div>';
      pop.classList.add('show');
      // the box grows with the screen (about a third of it, 340-600 px) and scrolls inside; on a phone nearly full width
      const vw = window.innerWidth, pw = vw < 700 ? vw - 24 : Math.round(Math.min(600, Math.max(340, vw * 0.34))); pop.style.width = pw + 'px';
      const r = anchor.getBoundingClientRect();
      pop.style.left = Math.min(window.innerWidth - pw - 12, Math.max(12, r.left)) + 'px';
      const hgt = pop.offsetHeight; let y = r.bottom + 8; if (y + hgt > window.innerHeight - 8) y = Math.max(8, r.top - hgt - 8); pop.style.top = y + 'px';
      pop.querySelector('.x').onclick = hidePopup;
      const q = c => pop.querySelector(c);
      if (q('.go-m')) q('.go-m').onclick = () => { hidePopup(); showInMula(L.m); };
      pop.querySelectorAll('.sc-o').forEach(b => b.onclick = () => { hidePopup(); scOpen({ kind: 'mn', x: T.id, i }, b.dataset.scope, anchor); });   // Msg 47
      if (q('.sc-m')) q('.sc-m').onclick = () => { hidePopup(); scOpen({ kind: 'mula', keys: L.m.b, l: L.m }, 'word', anchor); };
      if (q('.go-as')) q('.go-as').onclick = () => { hidePopup(); S.panes = ['att', null]; flash.nis = L.x.a; panelShown = false; setPanel('both'); };
      if (q('.go-aa')) q('.go-aa').onclick = () => { hidePopup(); jump(A().id, L.x.a[0], L.x.a); };
      if (q('.go-t')) q('.go-t').onclick = () => { hidePopup(); S.tikaPick = 'abh'; openInTika(L.t); };
      if (q('.go-d')) q('.go-d').onclick = () => { hidePopup(); S.tikaPick = 'dtd'; flash.dtd = L.d.b; panelShown = false; setPanel(V === 2 ? 'both' : 'tika', 'tika'); };
      if (q('.go-ts')) q('.go-ts').onclick = () => { hidePopup(); S.tikaPick = 'abh'; useTN(L.t); flash.nis = L.t.tw; setPanel(V === 2 ? 'both' : 'tika', 'tika'); };
      if (q('.go-a')) q('.go-a').onclick = () => { hidePopup(); jump(A().id, L.t.a[0], L.t.a); };
      if (q('.go-tp')) q('.go-tp').onclick = () => { hidePopup(); flash.nis = L.t.a; setPanel(V === 2 ? 'both' : 'tika', 'tika'); };
      q('.dict').onclick = () => { S.mode = 'dict'; S.dictLang = 'pali'; S.dictQ = w.roman; const dq = $('dict-q'); if (dq) dq.value = w.roman; save(); hidePopup(); document.body.classList.add('books-open'); render(); openEntry(keyOf(w)); };
      pop.querySelectorAll('[data-rep]').forEach(b => b.onclick = () => { hidePopup(); reportOn(b.dataset.rep, w); });
    }
    function hidePopup() { const p = $('popup'); if (p) { p.classList.remove('show'); p.dataset.dk = ''; } }
    function showMulaAlt(btn) {                                     // Msg 45: Mūla sentence, other possible translations
      const pop = $('popup'); if (!pop) return;
      let alts = []; try { alts = JSON.parse(btn.dataset.alt || '[]'); } catch (e) { alts = []; }
      pop.innerHTML = '<button class="x" aria-label="Close">×</button><div class="sc-h">' + esc(uiT('Other possible translations')) + '</div>' +
        '<ul class="mu-alts">' + alts.map(a => '<li>' + emph(a) + '</li>').join('') + '</ul>' +
        '<div class="sc-n">' + esc(uiT('The translation in the text follows the official Burmese translation of the Mūla.')) + '</div>';
      pop.classList.add('show');
      const r = btn.getBoundingClientRect(), pw = Math.min(380, window.innerWidth - 24); pop.style.width = pw + 'px';
      pop.style.left = Math.min(window.innerWidth - pw - 12, Math.max(12, r.left - pw / 2)) + 'px';
      let y = r.bottom + 8; if (y + 260 > window.innerHeight) y = Math.max(12, r.top - 270); pop.style.top = y + 'px';
      pop.querySelector('.x').onclick = hidePopup;
    }
    document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('.mu-alt'); if (b) { ev.stopPropagation(); ev.preventDefault(); showMulaAlt(b); } }, true);
    function showSentCard(sid, anchor) {
      const pop = $('popup'); if (!pop) return;
      const ws = sentWords(sid), st = T.sentences[sid];
      pop.innerHTML = '<button class="x" aria-label="Close">×</button><div class="sc-h">Sentence ' + (sid + 1) + '</div><div class="sc-p ' + pcls() + '">' + esc(ws.map(pali).join(' ')) + '</div>' +
        (S.lang === 'none' ? '' : '<div class="sc-t ' + tcls() + '">' + (isAI() ? emph(sEn(T, st)) : ws.map(w => (added(w) ? '[AI: ' : '') + mmFull(w) + (added(w) ? ']' : '')).join(' ')) + '</div>') +
        '<button class="look report" data-rep="sentence">Report a problem with this sentence</button>';
      pop.classList.add('show');
      const r = anchor.getBoundingClientRect(), pw = Math.min(340, window.innerWidth - 24); pop.style.width = pw + 'px';
      pop.style.left = Math.min(window.innerWidth - pw - 12, Math.max(12, r.left)) + 'px';
      let y = r.bottom + 8; if (y + 260 > window.innerHeight) y = Math.max(12, r.top - 270); pop.style.top = y + 'px';
      pop.querySelector('.x').onclick = hidePopup;
      pop.querySelector('[data-rep]').onclick = () => { hidePopup(); reportOn('sentence', ws[0]); };
    }

    /* ---------------- reporting: the unit follows the translation mode ---------------- */
    function reportUnits(w) {
      if (S.lang === 'none') return ['word'];
      if (pageWide()) return ['page'];
      const pl = eff(w.para).place;
      return pl === 'sentence' ? ['word', 'sentence'] : pl === 'paragraph' ? ['paragraph'] : ['word'];
    }
    function aboutOf(unit, w) {
      const P = T.paragraphs[w.para];
      if (unit === 'word') return { tag: 'word “' + w.roman + '”', quote: pali(w) + (S.script === 'ro' ? '' : '  (' + w.roman + ')') + '\n' + (isAI() && wEn(T, w) ? wEn(T, w) : mmMain(w)) };
      if (unit === 'sentence') { const ws = sentWords(w.sent); return { tag: 'sentence', quote: ws.map(pali).join(' ') + '\n' + (isAI() ? sEn(T, T.sentences[w.sent]) : ws.map(x => x.mm).join(' ')) }; }
      if (unit === 'paragraph') { const ws = paraWords(w.para).map(pali); return { tag: 'paragraph ' + (P.num ? '¶ ' + P.num : ''), quote: ws.length <= 6 ? ws.join(' ') : ws.slice(0, 3).join(' ') + ' … ' + ws.slice(-3).join(' ') }; }
      return { tag: 'page ' + w.page, quote: 'Page ' + w.page + ' of ' + T.title };
    }
    function reportOn(unit, w) { const a = aboutOf(unit, w); openFeedback(a.tag, a.quote); }

    /* ---------------- dictionary ---------------- */
    /* Msg 32 (Jansen, 24 Dec 2026). (a) A language selector above the search box: a search runs in ONE language (Pāḷi,
       Burmese or a translation language), so "man" no longer brings Pāḷi and English words together. (b, c) The dictionary
       covers every layer: the Pāḷi words of the Aṭṭhakathā and Abhinavaṭīkā nissayas with the book's Burmese meaning and
       its translations; the Pāḷi words of the Mūla, the Purāṇaṭīkā and an Abhinavaṭīkā without its nissaya with their
       places; and, in Burmese or a translation language, every sentence and note translation of all layers. Until Msg 32
       it held only the nissaya words with their Burmese meaning and the English inline in the base data (509 of 85,401
       words), so "red", "blue", "lotus" were not found though they occur. The translations of one language are loaded
       when that language is chosen (the reader's own files data/<part>.<lang>.js). Measured: review/msg32/dict_measure.py. */
    // the results and the entry are outside ui.js's reach (they hold Pāḷi and translations), so their few interface words are translated here
    const uiT = x => (window.NissayaUI && window.NissayaUI.tr && window.NissayaUI.tr(x)) || x;
    // Msg 37: the same forms come back many times (about 85,000 words); folding each once made the first search 0.4 s faster (CPU x4)
    const KEYM = new Map();
    const keyRo = ro => { let k = KEYM.get(ro); if (k === undefined) { k = fold(ro).replace(/[^a-z]/g, ''); if (KEYM.size < 400000) KEYM.set(ro, k); } return k; };
    const keyOf = w => keyRo(w.roman);
    const PUNCT = /[‘’“”"'.,;:?!–—()[\]{}။၊]/g;
    let DICT = null, DMAP = null;
    const dLayer = (t, nm) => nm === 'mula' ? 'Mūla' : nm === 'dtd' ? MULATIKA : ((TEXTS[t] || {}).tikaName || MULATIKA);
    const hasTNof = id => Object.values(TEXTS).some(x => x.layer === 'T' && x.att === id);
    /* Msg 41 (Jansen D6, 26 Dec 2026): "Every corrected variant and every other reading in a popup must also be findable
       in the Dictionary. The variant's entry links to the place in the text (the main text shows the main reading; the
       popup there shows the variant)." The variants are read from the word data, so a rebuild of the parts brings new or
       changed notes in without a change here: n.var (the var field of the corrections file), n.origPali of a corrected Pāḷi word
       (the book's printed form, shown as "Original book (Pāḷi)"), and the [AI: …] note n.ai: "more usual expression:
       <Myanmar> (<roman>)", a quoted Roman Pāḷi form right after reads / has / uses / says / gives / divides the words as
       (not after "this nissaya reads", not after "instead of", not "… as this book does"), and "has: <form>".
       A form that differs from the word only in spaces or punctuation is not a variant (D5: word division needs no note). */
    const MYC = { 'က': 'k', 'ခ': 'kh', 'ဂ': 'g', 'ဃ': 'gh', 'င': 'ṅ', 'စ': 'c', 'ဆ': 'ch', 'ဇ': 'j', 'ဈ': 'jh', 'ဉ': 'ñ', 'ည': 'ññ', 'ဋ': 'ṭ', 'ဌ': 'ṭh', 'ဍ': 'ḍ', 'ဎ': 'ḍh', 'ဏ': 'ṇ',
      'တ': 't', 'ထ': 'th', 'ဒ': 'd', 'ဓ': 'dh', 'န': 'n', 'ပ': 'p', 'ဖ': 'ph', 'ဗ': 'b', 'ဘ': 'bh', 'မ': 'm', 'ယ': 'y', 'ရ': 'r', 'လ': 'l', 'ဝ': 'v', 'သ': 's', 'ဟ': 'h', 'ဠ': 'ḷ', 'အ': '', 'ဿ': 'ss' };
    const MYI = { 'ဣ': 'i', 'ဤ': 'ī', 'ဥ': 'u', 'ဦ': 'ū', 'ဧ': 'e', 'ဩ': 'o', 'ဪ': 'o' }, MYV = { 'ါ': 'ā', 'ာ': 'ā', 'ိ': 'i', 'ီ': 'ī', 'ု': 'u', 'ူ': 'ū' };
    function myRo(s) {                                            // Myanmar-script Pāḷi -> Roman (build_mn100.translit)
      s = String(s || '').normalize('NFC').replace(/ဦ/g, 'ဦ'); let o = '', p = false;
      for (let i = 0; i < s.length; i++) {
        const c = s[i], nx = s[i + 1] || '';
        if (MYC[c] !== undefined) { if (p) o += 'a'; o += MYC[c]; p = true; }
        else if (MYI[c]) { if (p) o += 'a'; o += MYI[c]; p = false; }
        else if (c === 'ေ') { if (nx === 'ာ' || nx === 'ါ') { o += 'o'; i++; } else o += 'e'; p = false; }
        else if (MYV[c]) { o += MYV[c]; p = false; }
        else if (c === '်' || c === '္') p = false;
        else if (c === 'ျ') o += 'y'; else if (c === 'ြ') o += 'r'; else if (c === 'ွ') o += 'v'; else if (c === 'ှ') o += 'h';
        else if (c === 'ံ') { if (p) { o += 'a'; p = false; } o += 'ṃ'; }
        else if (c === '့' || c === 'း') { /* tone marks: none in Pāḷi */ }
        else { if (p) { o += 'a'; p = false; } o += c; }
      }
      if (p) o += 'a';
      return o.replace(/ṅṅ/g, 'ṅ');
    }
    // Roman Pāḷi -> Myanmar script (build/pali_script.to_myanmar), for a variant the note gives only in Roman letters
    const RC = { kh: 'ခ', gh: 'ဃ', ch: 'ဆ', jh: 'ဈ', 'ṭh': 'ဌ', 'ḍh': 'ဎ', th: 'ထ', dh: 'ဓ', ph: 'ဖ', bh: 'ဘ', k: 'က', g: 'ဂ', 'ṅ': 'င', c: 'စ', j: 'ဇ', 'ñ': 'ဉ', 'ṭ': 'ဋ', 'ḍ': 'ဍ', 'ṇ': 'ဏ',
      t: 'တ', d: 'ဒ', n: 'န', p: 'ပ', b: 'ဗ', m: 'မ', y: 'ယ', r: 'ရ', l: 'လ', v: 'ဝ', s: 'သ', h: 'ဟ', 'ḷ': 'ဠ' };
    const RVS = { a: '', 'ā': 'ာ', i: 'ိ', 'ī': 'ီ', u: 'ု', 'ū': 'ူ', e: 'ေ', o: 'ော' }, RVI = { a: 'အ', 'ā': 'အာ', i: 'ဣ', 'ī': 'ဤ', u: 'ဥ', 'ū': 'ဦ', e: 'ဧ', o: 'ဩ' };
    const RMED = { y: 'ျ', r: 'ြ', v: 'ွ', h: 'ှ' }, HBASE = 'ñnṇmlḷyv', TALLC = 'ခဂငဒပဝ';
    const RTOK = /kh|gh|ch|jh|ṭh|ḍh|th|dh|ph|bh|[kgṅcjñṭḍṇtdnpbmyrlvshḷ]|[aāiīuūeo]|ṃ|./g;
    function rCl(cs) {
      let out = '', i = 0;
      while (i < cs.length) {
        let c = cs[i]; const nx = cs[i + 1];
        if (c === 'ñ' && nx === 'ñ') { out += 'ည'; i += 2; }
        else if (c === 's' && nx === 's') { out += 'ဿ'; i += 2; }
        else if (c === 'ṅ' && nx !== undefined) { out += 'င်္'; i += 1; continue; }
        else { out += RC[c]; i += 1; }
        while (i < cs.length && RMED[cs[i]] && !(cs[i] === 'h' && !HBASE.includes(c))) {
          if (cs[i] === 'y' && i + 1 < cs.length && !RMED[cs[i + 1]]) break;
          out += RMED[cs[i]]; c = cs[i]; i++;
        }
        if (i < cs.length) out += '္';
      }
      return out;
    }
    function roWord(w) {
      const toks = w.match(RTOK) || []; let out = '', cl = [];
      for (const t of toks) {
        if (RC[t] !== undefined) cl.push(t);
        else if (RVS[t] !== undefined) {
          if (cl.length) {
            const base = rCl(cl), cons = base.match(/[ကခဂဃငစဆဇဈဉညဋဌဍဎဏတထဒဓနပဖဗဘမယရလဝသဟဠဿ]/g) || [], last = cons[cons.length - 1] || '';
            let sign = RVS[t];
            if ((t === 'ā' || t === 'o') && (TALLC.includes(last) || base.endsWith('ဒ္ဓ')) && !/[ျြ]/.test(base)) sign = t === 'ā' ? 'ါ' : 'ေါ';
            out += base + sign; cl = [];
          } else out += RVI[t];
        } else if (t === 'ṃ') { if (cl.length) { out += rCl(cl); cl = []; } out += 'ံ'; }
        else { if (cl.length) { out += rCl(cl) + '်'; cl = []; } out += t; }
      }
      if (cl.length) out += rCl(cl) + '်';
      return out;
    }
    const roMy = t => String(t || '').normalize('NFC').replace(/ṁ/g, 'ṃ').split(/([A-Za-zāīūṃṅñṭḍṇḷ]+)/).map(p => /[A-Za-zāīūṃṅñṭḍṇḷ]/.test(p) ? roWord(p.toLowerCase()) : p).join('');
    const PRO = /^[a-zāīūṃṁṅñṭḍṇḷ’'\- ]+$/i, ENW = /\b(the|with|to|be|that|of|and|is|in|by|for|it|this|which|as)\b/i;
    function variantsOf(w) {
      // the same form: equal letters, diacritics included (ā ≠ a), spaces and punctuation left out
      const ex = t => String(t || '').normalize('NFC').toLowerCase().replace(/ṁ/g, 'ṃ').replace(PUNCT, '').replace(/[\s\-]+/g, '');
      const n = w.n || {}, out = [], self = new Set([ex(w.roman)].concat(String(w.roman || '').split(/\s+/).map(ex)).filter(Boolean));
      const add = (ro, my, kind, src) => {
        ro = String(ro || '').replace(PUNCT, ' ').replace(/\s+/g, ' ').trim(); const k = keyRo(ro);
        if (!k || k.length < 2 || self.has(ex(ro)) || out.some(v => ex(v.ro) === ex(ro))) return;
        out.push({ k, ro, my: String(my || '').replace(PUNCT, ' ').replace(/\s+/g, ' ').trim(), kind, src: src || '' });
      };
      (Array.isArray(n.var) ? n.var : []).forEach(v => add(v.r || v, v.my, 'var', v.src));
      if (n.origPali && n.pfix) add(myRo(n.origPali), n.origPali, 'printed');
      const a = String(n.ai || ''); if (!a) return out;
      let m; const U = /more usual (?:expression|form|spelling|reading)s?\s*:\s*([^()\]]*?)\s*\(([^)]+)\)/gi;
      while ((m = U.exec(a))) if (PRO.test(m[2].trim())) add(m[2], m[1].trim(), 'usual');
      const Q = /[“"]([^”"]{1,80})[”"]/g;
      while ((m = Q.exec(a))) {
        const x = m[1].trim(); if (!PRO.test(x) || x.split(' ').length > 5 || (ENW.test(x) && !/\b(ca|vā|pi|hi)\b/.test(x))) continue;
        const pre = a.slice(Math.max(0, m.index - 70), m.index), post = a.slice(m.index + m[0].length, m.index + m[0].length + 40);
        if (/instead of\s*$/i.test(pre) || /\bnot\s+(have|has|read|reads|use|uses|give|gives)\s*$/i.test(pre)) continue;
        if (/\b(this|the) (nissaya|book)(['’]s)?\s+(reads?|has|prints?|gives?)\s*$/i.test(pre)) continue;
        if (/^\W*(\([^)]*\)\s*)?,?\s*(like|as) (this|the) (nissaya|book)/i.test(post)) continue;
        if (!/\b(reads?|has|have|uses?|says?|gives?|divides? the words as|reading|readings?|variant|form)\s*:?\s*$/i.test(pre)) continue;
        add(x, '', 'other');
      }
      const H = /\bhas:\s*(?:[\u1000-\u109f][\u1000-\u109f\s]*\(\s*)?([a-zāīūṃṁṅñṭḍṇḷ’' ]+)/gi;
      while ((m = H.exec(a))) add(m[1], '', 'other');
      return out;
    }
    const VKIND = { printed: 'the book’s printed form; corrected in the text', usual: 'more usual expression', other: 'reading of another edition', var: 'other reading' };
    // a variant found in the Dictionary: open its place, the word lit and its popup open (the popup names the variant)
    function jumpVar(t, i) {
      const X = TEXTS[t]; if (!X) return; let j = i;
      while (j > 0 && isAlt(X.words[j], X)) j--;                   // a second meaning (ဝါ) shares the box of the word before
      jump(t, j, [j]);
      setTimeout(() => { const tx = $('text'), el = tx && tx.querySelector('.w[data-i="' + j + '"]'); if (!el) return; scrollInto(el, null, false); showPopup(j, el); }, 120);
    }
    function buildDict() {
      const m = new Map();
      const get = (k, roman, pali) => { if (!m.has(k)) m.set(k, { key: k, pali, roman, gl: new Map(), lr: [], vr: [], n: 0 }); return m.get(k); };
      Object.values(TEXTS).forEach(t => (t.words || []).forEach(w => {
        const k = keyOf(w), mm = mmMain(w); if (!k || !mm) return;      // Msg 41: an author's remark is not part of the meaning
        const e = get(k, w.roman, w.pali); e.n++;
        if (!e.gl.has(mm)) e.gl.set(mm, { mm, refs: [] });
        e.gl.get(mm).refs.push({ t: t.id, i: w.i, page: w.page });
      }));
      // Msg 41 (D6): every variant reading (variantsOf): an entry of its own, or a part of the entry of the same form
      Object.values(TEXTS).forEach(t => (t.words || []).forEach(w => {
        const n = w.n; if (w.drop || !n || !(n.var || n.ai || (n.origPali && n.pfix))) return;    // about 2,400 of 85,000 words
        variantsOf(w).forEach(v => { const my = v.my || roMy(v.ro), e = get(v.k, v.ro, my); e.n++; e.vr.push({ t: t.id, i: w.i, page: w.page, ro: v.ro, my, of: w.roman, ofMy: w.pali, kind: v.kind, src: v.src }); });
      }));
      Object.values(TEXTS).filter(t => t.layer === 'A').forEach(t => ['mula', 'dtd', 'tika'].forEach(nm => {
        if (nm === 'tika' && hasTNof(t.id)) return;               // its words are in the Abhinavaṭīkā Nissaya
        ((t[nm] || {}).paras || []).forEach(p => p.ss.forEach(s => s.ro.forEach((ro, j) => {
          const k = keyRo(ro); if (!k) return;
          const e = get(k, ro.replace(PUNCT, ''), String(s.my[j] || ro).replace(PUNCT, '')); e.n++;
          e.lr.push({ t: t.id, nm, s: s.s, k: s.k + j, num: p.num });
        })));
      }));
      DICT = Array.from(m.values()); DMAP = m;
    }
    const dictEntry = k => { if (!DICT) buildDict(); return DMAP.get(k); };
    const TRX = (t, l) => ((window.NISSAYA_TR || {})[t] || {})[l] || {};
    const trWord = (t, i, l) => { const w = TEXTS[t].words[i]; return trMain(w, (l === 'en' && w.en) ? w.en : (TRX(t, l).w || {})[i] || ''); };   // Msg 41: without the author's remark
    // the languages the dictionary can search: Pāḷi, Burmese, and every language some part is translated into
    let DLANGS = null;                                            // Msg 37: asked several times per redraw; the texts do not change
    function dictLangs() {
      const nT = Object.keys(TEXTS).length; if (DLANGS && DLANGS.n === nT) return DLANGS.v.slice();
      const v = dictLangs0(); DLANGS = { n: nT, v }; return v.slice();
    }
    function dictLangs0() {
      const have = new Set();
      Object.values(TEXTS).forEach(t => { (t.langs || []).forEach(l => have.add(l)); if ((t.words || []).some(w => w.en) || (t.sentences || []).some(s => s.en)) have.add('en'); });
      return ['pali', 'mm'].concat(LANGS.map(x => x[0]).filter(l => l !== 'mm' && have.has(l)));
    }
    const dl = () => dictLangs().includes(S.dictLang) ? S.dictLang : 'pali';
    const dlName = l => l === 'pali' ? 'Pāḷi' : langName(l);
    const partsIn = l => Object.values(TEXTS).filter(X => X.tr && (X.langs || []).includes(l));
    const DLD = new Set();                                        // translation files the dictionary asked for that have answered
    const dictReady = l => l === 'pali' || l === 'mm' || partsIn(l).every(X => TRX(X.id, l).w || DLD.has(l + '|' + X.id));
    const DWAIT = {};                                             // per language: what to do once all its files have answered
    function dictLoad(l, done) {                                  // every translation file of language l, once
      if (dictReady(l)) return done && done();
      if (done) (DWAIT[l] = DWAIT[l] || []).push(done);
      partsIn(l).filter(X => !TRX(X.id, l).w && !DLD.has(l + '|' + X.id)).forEach(X => {
        const id = 'dtr-' + X.id + '-' + l; if (document.getElementById(id)) return;   // already on its way
        const fin = () => { DLD.add(l + '|' + X.id); if (dictReady(l)) { const w = DWAIT[l] || []; DWAIT[l] = []; w.forEach(f => f()); } };
        const sc = document.createElement('script'); sc.id = id; sc.src = 'data/' + X.tr + '.' + l + '.js'; sc.onload = fin; sc.onerror = fin; document.head.appendChild(sc);
      });
    }
    const DTR = {};                                               // per language: every entry's translated meanings, made once
    function entryTr(l) {
      if (DTR[l]) return DTR[l];
      if (!DICT) buildDict();
      const out = new Map();
      DICT.forEach(e => e.gl.forEach(g => g.refs.forEach(r => { const x = trWord(r.t, r.i, l); if (!x) return; if (!out.has(e)) out.set(e, new Set()); out.get(e).add(x); })));
      if (dictReady(l)) DTR[l] = out;
      return out;
    }
    const noSpace = l => ['mm', 'ja', 'th', 'km'].includes(l);
    const rxEsc = q => q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    function matcher(q, l) {                                      // a word (or the start of a word) of the chosen language
      const lq = q.toLowerCase();
      if (noSpace(l)) return x => { const t = String(x).toLowerCase(); return t === lq ? 100 : t.includes(lq) ? 60 : 0; };
      const whole = new RegExp('(^|[^\\p{L}\\p{M}])' + rxEsc(lq) + '(?![\\p{L}\\p{M}])', 'u'), start = new RegExp('(^|[^\\p{L}\\p{M}])' + rxEsc(lq), 'u');
      return x => { const t = String(x).toLowerCase(); return t === lq ? 100 : whole.test(t) ? 80 : start.test(t) ? 55 : 0; };
    }
    // every sentence and note of language l: [text, place label, go()]
    function dictSentences(l) {
      const out = [];
      Object.values(TEXTS).forEach(X => {
        const P = TRX(X.id, l), short = X.short.split(' ').slice(0, 2).join(' ');
        if (l !== 'mm') (X.sentences || []).forEach(st => {
          const t = (l === 'en' && st.en) || (P.s || {})[st.id]; if (!t) return;
          const w = X.words.find(w => w.sent === st.id); if (!w) return;
          out.push([t, short + ' · p. ' + w.page, { t: X.id, i: w.i, ws: X.words.filter(v => v.sent === st.id).map(v => v.i) }]);
        });
        (X.footnotes || []).forEach(f => {
          const t = l === 'mm' ? f.mm : (P.f || {})[f.k]; if (!t || f.w == null || !X.words[f.w]) return;
          out.push([t, short + ' · p. ' + f.page + ' · note', { t: X.id, i: f.w, ws: [f.w] }]);
        });
        if (X.layer !== 'A') return;
        ['mula', 'dtd', 'tika'].forEach(nm => {
          if (nm === 'tika' && hasTNof(X.id)) return;
          const sec = nm === 'mula' ? 'mu' : nm === 'dtd' ? 'd' : 't';
          ((X[nm] || {}).paras || []).forEach(p => p.ss.forEach(s => {
            const t = l === 'mm' ? s.bm : ((l === 'en' && s.en) || (P[sec] || {})[s.s]); if (!t) return;
            out.push([t, dLayer(X.id, nm) + ' · ' + short + (p.num ? ' · ¶ ' + p.num : ''), { t: X.id, nm, ks: s.ro.map((_, j) => s.k + j) }]);
          }));
        });
      });
      return out;
    }
    const DSENT = {};
    /* Msg 35: the search follows More (moreMatcher: Wildcards, Regex; None = as before) and the Target (tgUnits: only
       the chosen books; null = all texts). It stops after 0.6 s, so no pattern can freeze the page (r.cut). */
    const inUnits = (e, TS) => !TS || e.lr.some(r => TS.has(r.t + '|' + r.nm)) || Array.from(e.gl.values()).some(g => g.refs.some(r => TS.has(r.t))) || (e.vr || []).some(r => TS.has(r.t));
    const sentUnit = g => g.nm ? g.t + '|' + g.nm : g.t;
    function search(q, l) {
      if (!DICT) buildDict();
      q = q.trim(); if (!q) return { e: [], s: [] };
      const M = moreMatcher(q, l); if (M && M.bad) return { e: [], s: [], bad: M.bad };
      const TS = tgUnits(), t0 = Date.now(); let cut = false, tick = 0;
      const late = () => { if ((++tick & 127) === 0 && Date.now() - t0 > 600) cut = true; return cut; };
      const res = [];
      if (l === 'pali') {
        const fq = fold(q).replace(/[^a-z]/g, '');
        for (const e of DICT) {
          if (late()) break;
          let sc = 0; const fr = e.key;
          if (M) sc = (M.key ? M.test(fr) : (M.test(e.roman) || M.test(e.pali))) ? 90 : 0;
          else if (fq && fr === fq) sc = 100; else if (fq && fr.startsWith(fq)) sc = 80; else if (fq && fr.includes(fq)) sc = 60; else if (/[က-႟]/.test(q) && String(e.pali).includes(q)) sc = 70;
          if (sc) res.push([sc - e.roman.length / 100, e]);
        }
        const inT = TS ? res.filter(x => inUnits(x[1], TS)) : res;
        return { e: inT.sort((a, b) => b[0] - a[0]).slice(0, 80).map(x => x[1]), s: [], all: res.length, n: inT.length, cut, M };
      }
      const mt = M ? (x => M.test(x) ? 80 : 0) : matcher(q, l);
      if (l === 'mm') { for (const e of DICT) { if (late()) break; let sc = 0; for (const g of e.gl.values()) { sc = Math.max(sc, mt(g.mm)); if (sc && M) break; } if (sc) res.push([sc - e.roman.length / 100, e]); } }
      else { for (const [e, set] of entryTr(l)) { if (late()) break; let sc = 0; for (const x of set) { sc = Math.max(sc, mt(x)); if (sc && M) break; } if (sc) res.push([sc - e.roman.length / 100 + Math.min(e.n, 50) / 100, e]); } }
      if (!DSENT[l] || !dictReady(l)) DSENT[l] = dictSentences(l);
      const sh = [];
      for (const x of DSENT[l]) { if (late()) break; if ((!TS || TS.has(sentUnit(x[2]))) && mt(x[0])) sh.push(x); }
      const inT = TS ? res.filter(x => inUnits(x[1], TS)) : res;
      return { e: inT.sort((a, b) => b[0] - a[0]).slice(0, 80).map(x => x[1]), s: sh, all: res.length, n: inT.length, cut, M };
    }
    let openKey = null, DHITS = [];
    function paintDictLang() {
      tgPaintHead();
      const l = dl(), q = $('dict-q'); if (q) q.placeholder = 'Type a word in {1}…'.replace('{1}', dlName(l));
    }
    const snip = (t, q, l, at) => {                                // the part of a long sentence around the word found
      const i = at != null ? at : String(t).toLowerCase().indexOf(q.toLowerCase()); if (t.length <= 160 || i < 0) return t.length > 160 ? t.slice(0, 157) + '…' : t;
      const a = Math.max(0, i - 70); return (a ? '…' : '') + t.slice(a, a + 160) + (a + 160 < t.length ? '…' : '');
    };
    /* Msg 35, phase 2: the forms of one root stand together under the root as a heading (Digital Pāḷi Dictionary, Bodhirasa
       Bhikkhu, CC BY-NC-SA 4.0; data/dpd_roots.js from build/dpd_roots.py, about 190 kB, loaded only when a result list is
       shown). The list keeps its order: a root's group stands where its best form stood; a word DPD gives no root for stays
       on its own. Without the file (still loading, or offline) the list is as before. */
    let DPDW = 0;
    const dpdRoot = k => { const D = window.NISSAYA_DPD; if (!D) return null; const v = D.k[k]; if (v == null) return null; const i = Array.isArray(v) ? v[0] : v; return D.r[i] ? { i, r: D.r[i][0], m: D.r[i][1] } : null; };
    function dpdLoad() {
      if (window.NISSAYA_DPD || DPDW) return;
      DPDW = 1; const sc = document.createElement('script'); sc.src = 'data/dpd_roots.js';
      sc.onload = () => { if (S.mode === 'dict') { renderDictResults(); if (openKey) openEntry(openKey); } }; sc.onerror = () => { DPDW = 2; };
      document.head.appendChild(sc);
    }
    function dGroup(es, row) {
      if (!window.NISSAYA_DPD) { if (es.length) dpdLoad(); return es.map(row).join(''); }
      const by = new Map(); es.forEach(e => { const R = dpdRoot(e.key); if (R) { if (!by.has(R.i)) by.set(R.i, { R, es: [] }); by.get(R.i).es.push(e); } });
      const done = new Set(); let h = '';
      es.forEach(e => { const R = dpdRoot(e.key);
        if (!R || by.get(R.i).es.length < 2) { h += row(e); return; }
        if (done.has(R.i)) return; done.add(R.i);
        h += '<div class="droot" title="' + esc(uiT('Root (Digital Pāḷi Dictionary)')) + '"><span class="notr droot-r">' + esc(R.r) + '</span> <span class="droot-m">' + esc(R.m) + '</span> <span class="droot-n">' + by.get(R.i).es.length + '</span></div><div class="dgrp">' + by.get(R.i).es.map(row).join('') + '</div>'; });
      return h;
    }
    function renderDictResults() {
      const el = $('dict-results'); if (!el) return;
      paintDictLang();
      const l = dl(), q = S.dictQ || '', TS = tgUnits(), nb = S.dt.sel.length;
      const tryQ = S.dictMore === 'wild' ? ({ pali: ['dhamm*', '*pada', 'bhikkh?'], mm: ['ရဟန်း*'], en: ['lot*', '*light'], vi: ['sen*'] }[l] || [])
        : S.dictMore === 'rx' ? ({ pali: ['^dhamm(a|ā)$', '^(paduma|uppala)', 'sīla$'], mm: ['^ရဟန်း'], en: ['\\blotus(es)?\\b', '^red\\b'], vi: ['\\bhoa sen\\b'] }[l] || [])
        : ({ pali: ['disā', 'bhikkhū', 'paduma', 'ရဟန်း'], mm: ['ရဟန်း', 'ကြာ'], en: ['lotus', 'red', 'world'], vi: ['hoa sen', 'thế gian'] }[l] || []);
      const moreHint = S.dictMore === 'wild' ? '<br>' + esc(uiT('Wildcards: * = any letters, ? = one letter.')) : S.dictMore === 'rx' ? '<br>' + esc(uiT('Regular expression (JavaScript). Marks are optional (ā = a).')) : '';
      const tgtHint = TS ? '<div class="dtgt">' + esc(uiT('Searching only your {1}.'.replace('{1}', nBooks(nb)))) + ' <a data-all="1">' + esc(uiT('Search all texts')) + '</a></div>' : '';
      if (!q) {
        const parts = partsIn(l).length, all = Object.values(TEXTS).filter(X => X.layer === 'A' || X.layer === 'T').length;
        el.innerHTML = tgtHint + '<div class="dhint">' + (l === 'pali' ? esc(uiT('Type a Pāḷi word in Roman or Myanmar letters; diacritics are optional.')) + '<br>' + esc(uiT('It covers the Pāḷi words of the Mūla, the Aṭṭhakathā, the Abhinavaṭīkā and the Purāṇaṭīkā.'))
          : esc(uiT('Searches the {1} meanings of the Pāḷi words and the translations of the sentences and notes.'.replace('{1}', dlName(l)))) +
            (l !== 'mm' && parts < all ? '<br>' + esc(uiT('{1}: {2} of {3} parts are translated.'.replace('{1}', dlName(l)).replace('{2}', parts).replace('{3}', all))) : '')) + moreHint +
          (tryQ.length ? '<br><br>' + esc(uiT('Try:')) + ' ' + tryQ.map(x => '<a data-q="' + esc(x) + '">' + esc(x) + '</a>').join(' · ') : '') + '</div>';
      } else if (!dictReady(l)) {
        el.innerHTML = '<div class="dhint">' + esc(uiT('Loading the {1} translations…'.replace('{1}', dlName(l)))) + '</div>';
        dictLoad(l, () => { if (S.mode === 'dict' && dl() === l) renderDictResults(); });
      } else {
        const r = search(q, l); DHITS = r.s;
        const M = r.M;
        /* Jansen 24 Dec 22:15: with a Pāḷi search the meaning is in the Text language (the TEXT flag); English where that
           language has none yet; Burmese only when Burmese is the Text language. A word that only stands in a Pāḷi layer
           (Mūla, Purāṇaṭīkā …) has no nissaya meaning yet: it says so, and its book is shown as the place. */
        const gL = S.lang === 'mm' ? 'mm' : (S.lang && S.lang !== 'none' && dictLangs().includes(S.lang) ? S.lang : 'en');
        if (l === 'pali') [gL, 'en'].forEach(x => { if (x !== 'mm' && !dictReady(x)) dictLoad(x, () => { if (S.mode === 'dict' && dl() === 'pali' && S.dictQ === q) renderDictResults(); }); });
        const noMean = e => '<span class="dgl dnone">' + esc(uiT('(no meaning yet)')) + '</span>' + (e.lr.length ? '<span class="dpl notr">' + esc(Array.from(new Set(e.lr.map(x => dLayer(x.t, x.nm) + ' · ' + TEXTS[x.t].short.split(' ').slice(0, 2).join(' ')))).slice(0, 3).join('; ')) + '</span>' : '');
        const glOf = e => {
          if (l === 'mm') { const mt = M ? (x => M.test(x) ? 1 : 0) : matcher(q, l), g = Array.from(e.gl.values()).sort((a, b) => mt(b.mm) - mt(a.mm))[0]; if (g) return '<span class="dgl my">' + esc(g.mm) + '</span>'; }
          if (l === 'pali' || l === 'mm') {
            const gs = Array.from(e.gl.values()).sort((a, b) => b.refs.length - a.refs.length);
            if (!gs.length && e.vr.length) {                         // Msg 41 (D6): a variant reading: "variant of X:" and the meaning of X there
              const r0 = e.vr[0], vl = '<i class="dvar">' + esc(uiT('variant of {1}').replace('{1}', dLwOf(r0))) + '</i> ';
              if (gL === 'mm') return '<span class="dgl my">' + vl + esc(mmMain(TEXTS[r0.t].words[r0.i])) + '</span>';
              let lv = gL, tv = trWord(r0.t, r0.i, gL); if (!tv && gL !== 'en') { lv = 'en'; tv = trWord(r0.t, r0.i, 'en'); }
              return '<span class="dgl lg-' + lv + '">' + vl + (tv ? emph(tv) : '') + '</span>';
            }
            if (!gs.length) return noMean(e);
            if (gL === 'mm') return '<span class="dgl my">' + esc(gs[0].mm) + '</span>';
            const pick = x => { for (const g of gs) for (const rf of g.refs) { const t = trWord(rf.t, rf.i, x); if (t) return t; } return ''; };
            let lg = gL, t = pick(gL); if (!t && gL !== 'en') { lg = 'en'; t = pick('en'); }
            return t ? '<span class="dgl lg-' + lg + '">' + emph(t) + '</span>' : noMean(e);
          }
          const set = entryTr(l).get(e), mt = M ? (x => M.test(x) ? 1 : 0) : matcher(q, l), best = set ? Array.from(set).sort((a, b) => mt(b) - mt(a))[0] : '';
          return '<span class="dgl lg-' + l + '">' + esc(best || '') + '</span>';
        };
        // Jansen 24 Dec 22:15: how often each word occurs, "2/25" = in the books chosen in Target / in all texts (Target All: the total only)
        const dNum = e => { if (!TS) return '<span class="dnum" title="' + esc(uiT('Places in all texts')) + '">' + e.n + '</span>';
          const k = Array.from(e.gl.values()).reduce((s, g) => s + g.refs.filter(x => TS.has(x.t)).length, 0) + e.lr.filter(x => TS.has(x.t + '|' + x.nm)).length + e.vr.filter(x => TS.has(x.t)).length;
          return '<span class="dnum" title="' + esc(uiT('Places in your books / in all texts')) + '">' + k + '/' + e.n + '</span>'; };
        const pw = r.e.length + (r.n > 80 ? '+' : '');
        el.innerHTML = (r.bad ? '<div class="dhint dbad">' + esc(uiT(r.bad)) + '</div>' : '') + (r.bad ? '' : tgtHint) +
          (r.cut ? '<div class="dhint dbad">' + esc(uiT('The search stopped after 0.6 seconds; some results may be missing.')) + '</div>' : '') +
          (!r.bad && !r.e.length && !r.s.length ? '<div class="dhint">' + esc(uiT((TS ? 'Nothing found for “{1}” in your books.' : 'Nothing found for “{1}” in {2}.').replace('{1}', q).replace('{2}', dlName(l)))) +
            (TS && r.all ? ' <a data-all="1">' + esc(uiT('Search all texts')) + '</a>' : '') + '</div>' : '') +
          (r.e.length ? '<div class="dcount">' + esc(TS ? uiT('Pāḷi words in your books: {1} (in all texts: {2})'.replace('{1}', pw).replace('{2}', r.all > 80 ? '80+' : r.all)) : uiT('Pāḷi words: {1}'.replace('{1}', pw))) + '</div>' : '') +
          dGroup(r.e, e => '<div class="dres' + (e.key === openKey ? ' on' : '') + '" data-k="' + e.key + '"><span class="dw ' + pcls() + '">' + esc(dLw(e)) + '</span>' + (dSub(e) ? '<span class="dsub' + (S.script === 'ro' ? ' my' : '') + '">' + esc(dSub(e)) + '</span>' : '') + glOf(e) + dNum(e) + '</div>') +
          (r.s.length ? '<div class="dcount">' + esc(uiT('In sentences and notes: {1}'.replace('{1}', r.s.length))) + '</div>' +
            r.s.slice(0, 150).map((x, j) => '<div class="dsent" data-h="' + j + '"><span class="dst ' + (l === 'mm' ? 'my' : 'lg-' + l) + '">' + emph(snip(x[0], q, l, M ? Math.max(0, M.find(x[0])) : null)) + '</span><span class="dsub">' + esc(x[1]) + '</span></div>').join('') : '');
      }
      el.querySelectorAll('[data-q]').forEach(a => a.addEventListener('click', () => { S.dictQ = a.dataset.q; const q = $('dict-q'); if (q) q.value = S.dictQ; save(); renderDictResults(); }));
      el.querySelectorAll('[data-all]').forEach(a => a.addEventListener('click', () => { S.dt.target = 'all'; tgChanged(); }));
      el.querySelectorAll('.dres').forEach(d => d.addEventListener('click', () => { openEntry(d.dataset.k); if (narrow()) phoneSheet(null); }));   // phone: show the entry
      el.querySelectorAll('.dsent').forEach(d => d.addEventListener('click', () => { const h = DHITS[+d.dataset.h]; if (h) dictGo(h[2]); }));
      const first = el.querySelector('.dres');
      if (q && !openKey && first) openEntry(first.dataset.k);
    }
    // open a place found in the dictionary: a nissaya word or sentence in the main text, a Mūla / Purāṇaṭīkā sentence in the sidebar
    function dictGo(g) {
      if (g.nm == null) { jump(g.t, g.i, g.ws); return; }
      const X = TEXTS[g.t]; if (!X) return;
      const ls = g.nm === 'dtd' ? ((X.dtd || {}).links || []) : (X.links || []).filter(l => l.t === (g.nm === 'mula' ? 'm' : 't'));
      const L = ls.find(l => l.b.some(k => g.ks.includes(k)));
      if (L) jump(X.id, L.a[0], L.a);
      else { S.hist.push({ text: S.text, page: S.page, i: lastWord }); S.text = X.id; T = X; S.mode = 'reader'; S.page = 0; S.paraSet = {}; document.body.classList.remove('books-open'); save(); render(); }
      if (g.nm === 'dtd') S.tikaPick = 'dtd'; else if (g.nm === 'tika') S.tikaPick = 'abh';
      flash[g.nm] = g.ks; panelShown = false;
      setPanel(V === 2 ? 'both' : (g.nm === 'mula' ? 'mula' : 'tika'), g.nm === 'mula' ? 'mula' : 'tika');
    }
    // the meanings shown with an entry: Burmese, and the dictionary's language (in Pāḷi or Burmese: the reader's text
    // language; none when the reader reads in Burmese, so that no translation files are loaded for nothing)
    /* Msg 37 (Jansen, 25 Dec 2026): "All the Burmese-script Pali and the Burmese words just need to be removed for all
       non-Burmese translations. It must appear if the text language is set to Burmese." The Pāḷi stands only in the
       script the reader chose; the Burmese meanings only when the Text language is Burmese (or the dictionary searches in
       Burmese); the meanings are in the Text language, English where that language has none (also with "No translation"). */
    const entryLang = () => { const l = dl(); if (l !== 'pali' && l !== 'mm') return l; if (S.lang === 'mm') return null;
      return S.lang && S.lang !== 'none' && dictLangs().includes(S.lang) ? S.lang : 'en'; };
    const dictMy = () => S.lang === 'mm' || dl() === 'mm';         // Burmese meaning words are shown
    // the Pāḷi of an entry in the chosen script, and under it the Roman form (another script) or, with Roman letters, the Myanmar form for a Burmese reader
    // a phrase entry may carry the Myanmar marks of the book ("yogissalaṅkāro ၊pe၊ maṇḍane"): Roman punctuation when it is not shown in Myanmar letters
    const dRo = s => String(s || '').replace(/\s*၊\s*pe\s*၊\s*/g, ' …pe… ').replace(/\s*၊\s*/g, ', ').replace(/\s*။\s*/g, '. ').trim();
    const dLw = e => S.script === 'my' ? lw(e.roman, e.pali) : lw(dRo(e.roman), e.pali);
    const dSub = e => S.script !== 'ro' ? dRo(e.roman) : S.lang === 'mm' ? e.pali : '';
    const dLwOf = r => S.script === 'my' ? lw(r.of, r.ofMy) : lw(dRo(r.of), r.ofMy);   // Msg 41: the main reading a variant belongs to
    const trsOf = (g, tl) => { if (!tl) return [];                  // up to 3 meanings of a group in language tl, English where tl has none
      const of = x => Array.from(new Set(g.refs.map(r => trWord(r.t, r.i, x)).filter(Boolean))).slice(0, 3).map(t => [x, t]);
      const a = of(tl); return a.length || tl === 'en' ? a : of('en'); };
    function openEntry(k) {
      const e = dictEntry(k); if (!e) return;
      openKey = k;
      document.querySelectorAll('.dres').forEach(d => d.classList.toggle('on', d.dataset.k === k));
      const v = $('dict-view'); if (!v) return;
      const tl = entryLang();
      [tl, tl ? 'en' : null].forEach(x => { if (x && !dictReady(x)) dictLoad(x, () => { if (openKey === k && S.mode === 'dict') openEntry(k); }); });
      const my = dictMy();
      // Msg 35: with a Target, "Where it is used" lists the places in the chosen books; the others fold away below
      const TS = tgUnits(), inA = r => !TS || TS.has(r.t), inL = r => !TS || TS.has(r.t + '|' + r.nm);
      /* Msg 41 (D6): the variant readings of this form: "Variant of <main reading> (kind)", the main reading's meaning, and its
         places; a place opens the text at the main reading with its popup open (the popup gives the variant) */
      const vBlock = vrs => {
        const by = new Map();
        vrs.forEach(r => { const id = r.ro + '|' + r.of + '|' + r.kind + '|' + r.src; if (!by.has(id)) by.set(id, []); by.get(id).push(r); });
        return Array.from(by.values()).map(rs => { const r0 = rs[0], w0 = TEXTS[r0.t].words[r0.i], x = tl ? (trWord(r0.t, r0.i, tl) ? [tl, trWord(r0.t, r0.i, tl)] : trWord(r0.t, r0.i, 'en') ? ['en', trWord(r0.t, r0.i, 'en')] : null) : null;
          return '<div class="de-g de-v"><div class="de-num" title="' + esc(uiT('Variant reading')) + '">≈</div><div><div class="de-vl"><span class="dv-f ' + pcls() + '">' + esc(dLwOf({ of: r0.ro, ofMy: r0.my })) + '</span> = ' + esc(uiT('variant of {1}')).replace('{1}', '<b class="' + pcls() + '">' + esc(dLwOf(r0)) + '</b>') + ' <small class="dv-k">(' + esc(uiT(VKIND[r0.kind] || VKIND.var)) + (r0.src ? ', ' + esc(r0.src) : '') + ')</small></div>' +
            (my && mmMain(w0) ? '<div class="t my">' + esc(mmMain(w0)) + '</div>' : '') + (x ? '<div class="t en lg-' + x[0] + '">' + emph(x[1]) + '</div>' : '') +
            '<div class="refs">' + rs.map(r => '<a data-vt="' + r.t + '" data-vi="' + r.i + '" title="' + esc(uiT('Open the text at the main reading; its popup gives the variant')) + '">' + esc(TEXTS[r.t].short.split(' ').slice(0, 2).join(' ')) + ' · p. ' + r.page + '</a>').join('') + '</div></div></div>'; }).join('');
      };
      const block = (gls, lrs, vrs) => {
        const byPart = {};
        lrs.forEach(r => { const id = r.t + '|' + r.nm; (byPart[id] = byPart[id] || []).push(r); });
        return gls.map((g, j) => {
          const trs = trsOf(g, tl);
          return '<div class="de-g"><div class="de-num">' + (j + 1) + '</div><div>' + (my ? '<div class="t my">' + esc(g.mm) + '</div>' : '') + trs.map(x => '<div class="t en lg-' + x[0] + '">' + emph(x[1]) + '</div>').join('') +
            (!my && !trs.length ? '<div class="t dnone">' + esc(uiT('(no meaning yet)')) + '</div>' : '') +
            '<div class="refs">' + g.refs.map(r => '<a data-i="' + r.i + '" data-t="' + r.t + '">' + esc(TEXTS[r.t].short.split(' ').slice(0, 2).join(' ')) + ' · p. ' + r.page + '</a>').join('') + '</div></div></div>';
        }).join('') +
        Object.keys(byPart).map(id => { const rs = byPart[id], r0 = rs[0];
          return '<div class="de-g de-l"><div class="de-num">·</div><div><div class="de-ln">' + esc(dLayer(r0.t, r0.nm) + ' · ' + TEXTS[r0.t].short.split(' ').slice(0, 2).join(' ')) + ' <small>' + esc(uiT('(Pāḷi with a sentence translation)')) + '</small></div><div class="refs">' +
            rs.map(r => '<a data-lr="' + r.t + '|' + r.nm + '|' + r.k + '">' + (r.num ? '¶ ' + r.num : '·') + '</a>').join('') + '</div></div></div>'; }).join('') + vBlock(vrs || []);
      };
      const gAll = Array.from(e.gl.values());
      const gIn = gAll.map(g => ({ mm: g.mm, refs: g.refs.filter(inA) })).filter(g => g.refs.length), lIn = e.lr.filter(inL);
      const gOut = TS ? gAll.map(g => ({ mm: g.mm, refs: g.refs.filter(r => !inA(r)) })).filter(g => g.refs.length) : [], lOut = TS ? e.lr.filter(r => !inL(r)) : [];
      const vIn = e.vr.filter(inA), vOut = TS ? e.vr.filter(r => !inA(r)) : [];
      const nIn = gIn.reduce((s, g) => s + g.refs.length, 0) + lIn.length + vIn.length, nOut = gOut.reduce((s, g) => s + g.refs.length, 0) + lOut.length + vOut.length;
      const R = dpdRoot(k);
      const sub = dSub(e);
      v.innerHTML = '<div class="de"><div class="de-h"><div class="pp ' + pcls() + '">' + esc(dLw(e)) + '</div>' + (sub ? '<div class="pr' + (S.script === 'ro' ? ' my' : '') + '">' + esc(sub) + '</div>' : '') +
        (R ? '<div class="de-root" title="' + esc(uiT('Root (Digital Pāḷi Dictionary)')) + '"><span class="notr">' + esc(R.r) + '</span> · ' + esc(R.m) + ' <small class="notr">DPD</small></div>' : '') + '<div class="de-n">' +
        (TS ? esc(uiT('{1} occurrences in your books ({2} in all texts)'.replace('{1}', nIn).replace('{2}', e.n))) : esc(uiT('Places in all texts')) + ': ' + e.n) + '</div></div>' +   // Msg 37: in the interface language (it was English "79 occurrences in this preview")
        (TS ? '<div class="de-wh">' + esc(uiT('Where it is used in your {1}'.replace('{1}', nBooks(S.dt.sel.length)))) + '</div>' : '') +
        (nIn ? block(gIn, lIn, vIn) : '<div class="dhint">' + esc(uiT('Not in your books.')) + '</div>') +
        (nOut ? '<details class="de-out"><summary>' + esc(uiT('{1} more places outside your books'.replace('{1}', nOut))) + '</summary>' + block(gOut, lOut, vOut) + '</details>' : '') + '</div>';
      v.querySelectorAll('.refs a[data-i]').forEach(a => a.addEventListener('click', () => jump(a.dataset.t, +a.dataset.i, [+a.dataset.i])));
      v.querySelectorAll('.refs a[data-lr]').forEach(a => a.addEventListener('click', () => { const [t, nm, kk] = a.dataset.lr.split('|'); dictGo({ t, nm, ks: [+kk] }); }));
      v.querySelectorAll('.refs a[data-vt]').forEach(a => a.addEventListener('click', () => jumpVar(a.dataset.vt, +a.dataset.vi)));   // Msg 41 (D6)
    }
    // Msg 32: a Pāḷi word of the Mūla / Purāṇaṭīkā in word mode: its meanings from the dictionary, in a small card
    function showDictCard(k, anchor) {
      const pop = $('popup'); if (!pop) return;
      const e = dictEntry(k), tl = S.lang === 'mm' ? null : (S.lang !== 'none' && dictLangs().includes(S.lang) ? S.lang : 'en'), my = S.lang === 'mm';   // Msg 37: Burmese only for a Burmese reader
      [tl, tl && tl !== 'en' ? 'en' : null].forEach(x => { if (x && !dictReady(x)) dictLoad(x, () => { if (pop.classList.contains('show') && pop.dataset.dk === k && pop.querySelector('.dc-h')) showDictCard(k, anchor); }); });
      pop.dataset.dk = k;
      const gls = e ? Array.from(e.gl.values()).sort((a, b) => b.refs.length - a.refs.length).slice(0, 4) : [];
      pop.innerHTML = '<button class="x" aria-label="Close">×</button><div class="sc-h ' + pcls() + '">' + esc(e ? dLw(e) : k) + '</div>' +
        (gls.length ? '<div class="dc-h">' + esc('Meanings the nissayas give for this word (dictionary):') + '</div>' + gls.map(g => {
          const x = trsOf(g, tl)[0];
          return '<div class="dc-g">' + (my ? '<span class="my">' + esc(g.mm) + '</span>' : '') + (x ? (my ? '<br>' : '') + '<span class="lg-' + x[0] + '">' + emph(x[1]) + '</span>' : my ? '' : '<span class="dnone">' + esc(uiT('(no meaning yet)')) + '</span>') + ' <small class="notr">(' + g.refs.length + ')</small></div>'; }).join('')
          : '<div class="dc-h">' + esc('The nissayas give no meaning for this word form.') + '</div>') +
        (e ? '<div class="pop-btns"><button class="look dict">Look up in the dictionary</button></div>' : '');
      pop.classList.add('show');
      const r = anchor.getBoundingClientRect(), pw = Math.min(340, window.innerWidth - 24); pop.style.width = pw + 'px';
      pop.style.left = Math.min(window.innerWidth - pw - 12, Math.max(12, r.left)) + 'px';
      const hgt = pop.offsetHeight; let y = r.bottom + 8; if (y + hgt > window.innerHeight - 8) y = Math.max(8, r.top - hgt - 8); pop.style.top = y + 'px';
      pop.querySelector('.x').onclick = hidePopup;
      const b = pop.querySelector('.dict');
      if (b) b.onclick = () => { S.mode = 'dict'; S.dictLang = 'pali'; S.dictQ = e.roman; const dq = $('dict-q'); if (dq) dq.value = e.roman; save(); hidePopup(); document.body.classList.add('books-open'); render(); openEntry(k); };
    }

    /* ---------------- dictionary: Language · Target · More (Msg 35) ---------------- */
    /* Jansen, Msg 33-35 (24 Dec 2026). Right under Texts | Dictionary three dropdowns in one row: Language (flags only;
       Pāḷi = the brown "Pā" badge), Target (All / Select…) and More (Wildcards / Regex / None, default None). More applies
       to the dictionary search AND to the book search of the Target panel. Target "Select…" opens one panel: on a computer
       a split view over the main window (Find books above, Selection below), on a phone a full-screen sheet with two tabs.
       Find books: Search | Lists | Tree with "Add to list". Selection: Resources ← → Selected; no tick boxes, a click on a
       book highlights it, the arrows move the highlighted ones; counters "n/total". A "book" is any level (Nikāya, book,
       chapter, part); a Layer list adds one layer only. Books not in the reader yet are listed in grey (one tick box,
       shown in all three tabs, default on); touching one shows a short note. The choice is kept on the device
       (S.dt in the reader's settings); the chip "2 books ×" goes back to All. Results and "Where it is used" follow it.
       Units: a nissaya text is its id (DN1.1, DNT1.1); the Pāḷi of a layer without a nissaya is id|mula, id|dtd, id|tika,
       so the Purāṇaṭīkā of the DN 0 Introduction (DN0.1|dtd) can be chosen and searched like any other part. */
    const TG_DEF = { res: [], sel: [], target: 'all', grey: true, layer: '', how: 'search', q: '', dd: { pit: 'P:SUT', nk: 'N:DN', bk: '', ch: '', pt: '' } };
    S.dt = Object.assign({}, TG_DEF, S.dt || {}); S.dt.dd = Object.assign({}, TG_DEF.dd, S.dt.dd || {});
    if (!['none', 'wild', 'rx'].includes(S.dictMore)) S.dictMore = 'none';
    const TG_LAY = [['', 'All layers'], ['mula', 'Mūla'], ['A', 'Aṭṭhakathā'], ['abh', 'Abhinavaṭīkā'], ['pur', MULATIKA]];
    const LAYN = { mula: 'Mūla', A: 'Aṭṭhakathā', abh: 'Abhinavaṭīkā', pur: MULATIKA };
    const TIER = { pitaka: 'Piṭaka', nikaya: 'Nikāya', book: 'Book', chapter: 'Chapter', part: 'Part', layer: 'Layer' };
    const GREY_MSG = 'We are intensively working to make this book available. We have enough funding to continue. Additional funding would help us purchase more technical resources to progress faster.';
    // one character in, one character out: a match in the folded text marks the same letters in the original
    const fold1 = c => { const f = c.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); return f.length === 1 ? f : c.toLowerCase().length === 1 ? c.toLowerCase() : c; };
    const foldK = s => Array.from(String(s || '').normalize('NFC')).map(fold1).join('');
    const tikaOf = X => (X.layer === 'T' ? (TEXTS[X.att] || {}).tikaName : X.tikaName) || MULATIKA;
    const layOfName = n => n === 'Abhinavaṭīkā' ? 'abh' : 'pur';
    function unitLayer(u) {
      const [id, nm] = u.split('|'), X = TEXTS[id]; if (!X) return '';
      if (!nm) return X.layer === 'A' ? 'A' : layOfName(tikaOf(X));
      return nm === 'mula' ? 'mula' : nm === 'dtd' ? 'pur' : layOfName(X.tikaName || MULATIKA);
    }
    // the code of a unit, with the ṭīkā named: DN 1.1, DNṬa 1.1 (Abhinavaṭīkā), DNṬp 16.26 (Purāṇaṭīkā)
    function unitCode(u) {
      const [id, nm] = u.split('|'), m = id.match(/^([A-Z]+?)(T?)(\d.*)$/); if (!m) return id;
      if (!nm) return NAMES.partCode(id);
      return nm === 'mula' ? m[1] + ' ' + m[3] + ' Mūla' : NAMES.tikaAbbr(m[1], unitLayer(u)) + ' ' + m[3];
    }
    const shortS = s => String(s || '').replace(/\bSutta\b/g, 'S.');
    /* the tree: catalog.js (every book, loaded when the panel first opens) + the reader's SHELF (what can be read) */
    let TG = null;
    function tgBuild() {
      const N = {}, roots = [], order = [], CAT = window.NISSAYA_CATALOG;
      const mk = (id, kind, o, parent) => { const n = Object.assign({ id, kind, kids: [], parent: parent || null, name: '' }, o); N[id] = n; (parent ? parent.kids : roots).push(n); return n; };
      const shV = {}, shS = {};
      SHELF.forEach(pi => pi.books.forEach(b => b.vaggas.forEach(v => { shV[b.short + '|' + v.name] = v; v.suttas.forEach(s => { shS[b.short + '|' + v.name + '|' + s.n] = s; }); })));
      function parts(s, ch) {
        s.parts.forEach(p => {
          const X = p.id && TEXTS[p.id]; if (!X) return;
          mk('U:' + p.id, 'part', { name: p.label, unit: p.id, nk: ch.nk }, ch);
          if (X.layer !== 'A') return;
          ['mula', 'dtd', 'tika'].forEach(nm => {                 // the Pāḷi of a layer without its nissaya, beside its Aṭṭhakathā part
            if (!((X[nm] || {}).paras || []).length || (nm === 'tika' && hasTNof(X.id))) return;
            const u = X.id + '|' + nm;
            mk('U:' + u, 'part', { name: LAYN[unitLayer(u)] + ' (Pāḷi) ' + p.label.replace(/^Aṭṭhakathā /, ''), unit: u, nk: ch.nk, pali: true }, ch);
          });
        });
      }
      function chapter(nk, bkey, vname, x, parent) {
        const s = shS[nk + '|' + vname + '|' + x.n];
        const ch = mk('C:' + bkey + ':' + x.n, 'chapter', { n: x.n, name: String(x.t || x.name).replace(/^\d+\s+/, ''), my: s ? s.my : '', nk }, parent);
        if (s) parts(s, ch);
      }
      function book(nk, g, parent, pkey) {
        const key = pkey + ':' + g.t, b = mk('B:' + key, 'book', { name: g.t, sub: g.sub || '', nk }, parent);
        const kids = (g.c || []).slice(), sv = shV[nk + '|' + g.t];
        if (sv) sv.suttas.forEach(s => { if (!kids.some(k => k.n === s.n)) kids.push({ t: s.name, n: s.n }); });   // DN 0 Introduction
        kids.sort((a, c) => (a.n == null || c.n == null) ? 0 : a.n - c.n);
        kids.forEach(k => k.n != null ? chapter(nk, key, g.t, k, b) : book(nk, k, b, key));
      }
      if (CAT && CAT[0]) {
        CAT[0].c.forEach(pi => {
          const P = mk('P:' + pi.s, 'pitaka', { name: pi.t }, null);
          (pi.c || []).forEach(nk => { const n = mk('N:' + nk.s, 'nikaya', { name: nk.t, nk: nk.s, sub: nk.note || '' }, P); (nk.c || []).forEach(x => x.n != null ? chapter(nk.s, nk.s, '', x, n) : book(nk.s, x, n, nk.s)); });
        });
      } else {
        SHELF.forEach(pi => {
          const P = mk('P:' + ({ Sutta: 'SUT', Vinaya: 'VIN', Abhidhamma: 'ABH' }[pi.short] || pi.short), 'pitaka', { name: pi.name }, null);
          pi.books.forEach(b => { const n = mk('N:' + b.short, 'nikaya', { name: b.name, nk: b.short }, P); b.vaggas.forEach(v => book(b.short, { t: v.name, sub: v.sub, c: [] }, n, b.short)); });
        });
      }
      (function walk(list, d) { list.forEach(n => { n.depth = d; order.push(n); walk(n.kids, d + 1); }); })(roots, 0);
      for (let i = order.length - 1; i >= 0; i--) { const n = order[i]; n.parts = n.kind === 'part' ? [n.unit] : [...new Set(n.kids.flatMap(k => k.parts))]; }
      order.forEach(n => {
        const ch = n.kind === 'part' ? n.parent : n.kind === 'chapter' ? n : null;
        n.chCode = ch ? ch.nk + ' ' + ch.n : '';
        n.hay = [n.kind === 'nikaya' ? n.nk : '', n.chCode, n.chCode.replace(/\s+/g, ''), n.name, n.my || '', n.sub || '',
          n.kind === 'part' ? unitCode(n.unit) + ' | ' + unitCode(n.unit).replace(/\s+/g, '') + ' | ' + LAYN[unitLayer(n.unit)] : ''].filter(Boolean).join(' | ');
      });
      TG = { N, roots, order, cat: !!(CAT && CAT[0]) };
      return TG;
    }
    const tg = () => (TG && (TG.cat || !window.NISSAYA_CATALOG)) ? TG : tgBuild();
    const itemKey = it => it.k + '#' + (it.L || '');
    const tgItemUnits = it => { const n = tg().N[it.k]; return n ? n.parts.filter(u => !it.L || unitLayer(u) === it.L) : []; };
    const tgHas = (list, it) => list.some(x => itemKey(x) === itemKey(it));
    let TGU = null, TGUk = '';
    function tgUnits() {                                           // the units the dictionary searches, or null = all texts
      if (S.dt.target !== 'sel' || !S.dt.sel.length) return null;
      const k = S.dt.sel.map(itemKey).join(',');
      if (k !== TGUk) { TGUk = k; TGU = new Set(S.dt.sel.flatMap(tgItemUnits)); }
      return TGU;
    }
    const nBooks = n => n === 1 ? '1 book' : '{1} books'.replace('{1}', n);
    const nParts = n => n === 1 ? '1 part' : '{1} parts'.replace('{1}', n);
    // "[Chapter] DN Mahāvagga: 16 Mahāparinibbāna S. (2 parts)": one font, the tier word in small capitals, one colour per tier
    function tgLabel(it, opt = {}) {
      const n = tg().N[it.k]; if (!n) return '';
      const p = n.kind === 'part' ? [] : tgItemUnits(it), lay = it.L && n.kind !== 'part';
      const tier = lay ? 'layer' : n.kind;
      let path = '', name = n.name;
      if (n.kind === 'book') { const a = []; for (let x = n.parent; x && x.kind === 'book'; x = x.parent) a.unshift(x.name); path = [n.nk].concat(a).join(' '); }
      else if (n.kind === 'chapter') { path = n.nk + (n.parent && n.parent.kind === 'book' ? ' ' + n.parent.name : ''); name = n.n + ' ' + shortS(n.name); }
      else if (n.kind === 'part') { path = n.chCode; name = opt.full ? n.name : n.name.replace(/\s*\([^()]*\)\s*$/, ''); }
      if (opt.bare) path = '';
      return '<span class="tg-tier">' + esc(TIER[tier]) + '</span> <span class="notr tg-nm">' + (opt.hl ? opt.hl(path ? path + ': ' + name : name) : esc(path ? path + ': ' + name : name)) + '</span>' +
        (lay ? ' · <span>' + esc('{1} only'.replace('{1}', LAYN[it.L])) + '</span>' : '') + (n.kind !== 'part' && p.length ? ' <span class="tg-np">(<span>' + esc(nParts(p.length)) + '</span>)</span>' : '');
    }
    const tgText = it => { const d = document.createElement('div'); d.innerHTML = tgLabel(it); return d.textContent; };

    /* More: None (letters as typed), Wildcards (* any letters, ? one letter), Regex (a JavaScript regular expression).
       A regular expression is checked before it runs: one that could take very long (a repeated group that holds a
       repetition or an alternative, a back-reference, more than two open repetitions, over 160 characters) is refused
       with a short message, and every search stops after 0.6 s, so a pattern can never freeze the page. */
    function rxCheck(src) {
      if (src.length > 160) return 'This expression could take very long. Please simplify it.';
      if (/\\[1-9]|\\k</.test(src)) return 'This expression could take very long. Please simplify it.';
      const st = []; let cls = false, unb = 0;
      const repAt = i => { const c = src[i]; if (c === '*' || c === '+') return true; const m = c === '{' && src.slice(i).match(/^\{(\d+)(,(\d*))?\}/); return !!(m && m[2] && (m[3] === '' || +m[3] > 1)); };
      for (let i = 0; i < src.length; i++) {
        const c = src[i];
        if (c === '\\') { i++; continue; }
        if (cls) { if (c === ']') cls = false; continue; }
        if (c === '[') { cls = true; continue; }
        if (c === '(') { st.push({ rep: false, alt: false }); continue; }
        if (c === '|') { if (st.length) st[st.length - 1].alt = true; continue; }
        if (c === ')') { const g = st.pop() || {}; if (repAt(i + 1) && (g.rep || g.alt)) return 'This expression could take very long. Please simplify it.'; continue; }
        if (repAt(i)) { unb++; st.forEach(g => { g.rep = true; }); }
      }
      if (unb > 2) return 'This expression could take very long. Please simplify it.';
      try { new RegExp(src, 'iu'); } catch (e) { return 'Not a valid expression: {1}'.replace('{1}', String(e.message).replace(/^Invalid regular expression: /, '')); }
      return '';
    }
    const wildRx = (q, star, one) => q.replace(/\*+/g, '*').split('').map(c => c === '*' ? star : c === '?' ? one : rxEsc(c)).join('');
    const MAXT = 1500;                                             // a long note is tested on its first 1,500 letters
    /* the dictionary's matcher for a word list (kind 'pali') or the meanings and sentences of language l */
    function moreMatcher(q, l) {
      const how = S.dictMore;
      if (how === 'rx') {
        const bad = rxCheck(q); if (bad) return { bad };
        const re = new RegExp(q, 'iu');
        const find = t => { t = String(t).slice(0, MAXT); let m = re.exec(t); if (m) return m.index; m = re.exec(foldK(t)); return m ? m.index : -1; };
        return { find, test: t => find(t) >= 0 };
      }
      if (how === 'wild') {
        if ((q.match(/\*/g) || []).length > 4) return { bad: 'This expression could take very long. Please simplify it.' };
        if (l === 'pali' && !/[က-႟]/.test(q)) {
          const re = new RegExp('^' + wildRx(fold(q).replace(/[^a-z*?]/g, ''), '[a-z]*', '[a-z]') + '$');
          return { key: true, test: k => re.test(k), find: () => 0 };
        }
        if (l === 'pali' || noSpace(l)) {                         // Myanmar letters, Burmese, Japanese, Thai, Khmer: no spaces between words
          const re = new RegExp(wildRx(q.toLowerCase(), '[^\\s]{0,30}', '[^\\s]'), 'u');
          const find = t => { const m = re.exec(String(t).toLowerCase().slice(0, MAXT)); return m ? m.index : -1; };
          return { find, test: t => find(t) >= 0 };
        }
        const re = new RegExp('^' + wildRx(foldK(q), '.*', '.') + '$', 'u');   // one word, letters with or without marks
        const find = t => { const s = String(t).slice(0, MAXT), rx = /[\p{L}\p{M}\p{N}’']+/gu; let m; while ((m = rx.exec(s))) if (re.test(foldK(m[0]))) return m.index; return -1; };
        return { find, test: t => find(t) >= 0 };
      }
      return null;
    }
    /* the book search of the Target panel: None = every typed word somewhere (marks optional), Wildcards, Regex */
    function bookMatcher(q) {
      q = String(q || '').trim(); if (!q) return null;
      if (S.dictMore === 'rx') {
        const bad = rxCheck(q); if (bad) return { bad };
        const re = new RegExp(q, 'iu');
        return { test: h => re.test(h) || re.test(foldK(h)), rx: new RegExp(q, 'giu') };
      }
      if (S.dictMore === 'wild') {
        if ((q.match(/\*/g) || []).length > 4) return { bad: 'This expression could take very long. Please simplify it.' };
        const src = wildRx(foldK(q), '[^|]*', '[^|]'), re = new RegExp(src, 'u');
        return { test: h => re.test(foldK(h)), rx: new RegExp(src, 'gu') };
      }
      // a number is a whole number: DN 0 does not find DN 10, DN 1 finds DN 1.1 but not DN 16
      const ws = foldK(q).split(/\s+/).filter(Boolean).map(w => /^[\d.]+$/.test(w) ? '(?<![\d.])' + rxEsc(w) + '(?!\d)' : rxEsc(w));
      const res = ws.map(w => new RegExp(w));
      return { test: h => { const f = foldK(h); return res.every(r => r.test(f)); }, rx: new RegExp(ws.join('|'), 'g') };
    }
    function hlText(t, M) {                                        // the letters found, marked
      const s = String(t).normalize('NFC');
      if (!M || M.bad || !M.rx) return esc(s);
      const on = new Array(s.length).fill(false), run = x => { const r = []; M.rx.lastIndex = 0; let m, k = 0; while ((m = M.rx.exec(x)) && k++ < 200) { if (!m[0].length) { M.rx.lastIndex++; continue; } r.push([m.index, m.index + m[0].length]); } return r; };
      let r = run(s); if (!r.length) r = run(foldK(s));
      r.forEach(([a, b]) => { for (let i = a; i < b && i < on.length; i++) on[i] = true; });
      let h = '', open = false;
      Array.from(s).forEach((c, i) => { if (on[i] && !open) { h += '<mark>'; open = true; } if (!on[i] && open) { h += '</mark>'; open = false; } h += esc(c); });
      return h + (open ? '</mark>' : '');
    }

    /* the three dropdowns under Texts | Dictionary */
    const PA_BADGE = '<span class="tg-pa" title="Pāḷi">Pā</span>';
    const dFlag = c => c === 'pali' ? PA_BADGE : flagT(c);
    const MORE_O = [['none', 'None', 'letters as typed'], ['wild', 'Wildcards', '* any letters · ? one letter'], ['rx', 'Regex', 'regular expression']];
    function tgMountHead() {
      const old = document.querySelector('.only-dict .dict-lang'); if (!old) return;
      const box = document.createElement('div'); box.className = 'tg-head'; box.dataset.r = 'tg-head';
      box.innerHTML = '<div class="tg-ctl tg-lang"><span class="ctl-label">Language</span><button type="button" class="tg-dbtn" data-r="dict-lang" aria-haspopup="listbox" aria-expanded="false" title="Dictionary language"></button><div class="tg-menu" data-r="dict-lmenu" role="listbox" hidden></div></div>' +
        '<div class="tg-ctl tg-tgt"><span class="ctl-label">Target</span><button type="button" class="tg-dbtn" data-r="dict-target" aria-haspopup="listbox" aria-expanded="false" title="Target"></button><div class="tg-menu" data-r="dict-tmenu" role="listbox" hidden>' +
        '<button type="button" data-t="all"><b>All</b><small>every text in the reader</small></button><button type="button" data-t="sel"><b>Select…</b><small>choose the books to search</small></button></div></div>' +
        '<div class="tg-ctl tg-more"><span class="ctl-label">More</span><button type="button" class="tg-dbtn" data-r="dict-more" aria-haspopup="listbox" aria-expanded="false" title="More"></button><div class="tg-menu" data-r="dict-mmenu" role="listbox" hidden>' +
        MORE_O.map(o => '<button type="button" data-m="' + o[0] + '"><b>' + esc(o[1]) + '</b><small>' + esc(o[2]) + '</small></button>').join('') + '</div></div>' +
        '<div class="tg-chipw" data-r="dict-chip"></div>';
      old.replaceWith(box);
      const menus = () => box.querySelectorAll('.tg-menu');
      const toggle = (btn, menu) => { const was = !menu.hidden; menus().forEach(m => { m.hidden = true; }); box.querySelectorAll('.tg-dbtn').forEach(b => b.setAttribute('aria-expanded', 'false')); if (!was) { menu.hidden = false; btn.setAttribute('aria-expanded', 'true'); } };
      [['dict-lang', 'dict-lmenu'], ['dict-target', 'dict-tmenu'], ['dict-more', 'dict-mmenu']].forEach(([b, m]) => $(b).addEventListener('click', e => { e.stopPropagation(); toggle($(b), $(m)); }));
      document.addEventListener('click', e => { if (!e.target.closest('.tg-head')) { menus().forEach(m => { m.hidden = true; }); box.querySelectorAll('.tg-dbtn').forEach(b => b.setAttribute('aria-expanded', 'false')); } });
      $('dict-lmenu').addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (!b) return; S.dictLang = b.dataset.l; openKey = null; save(); toggle($('dict-lang'), $('dict-lmenu')); renderDictResults(); });
      $('dict-tmenu').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; toggle($('dict-target'), $('dict-tmenu')); if (b.dataset.t === 'all') { S.dt.target = 'all'; tgChanged(); } else tgOpen(S.dt.sel.length || S.dt.res.length ? 'sel' : 'find'); });
      $('dict-mmenu').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; toggle($('dict-more'), $('dict-mmenu')); tgSetMore(b.dataset.m); });
    }
    function tgSetMore(m) { S.dictMore = m; save(); renderDictResults(); tgRender(); }
    function tgPaintHead() {
      const lb = $('dict-lang'); if (!lb || lb.tagName !== 'BUTTON') return;
      const l = dl();
      lb.innerHTML = dFlag(l) + '<i>▾</i>'; lb.dataset.v = l;
      const lm = $('dict-lmenu'), want = dictLangs().join(',');
      if (lm.dataset.opts !== want) { lm.dataset.opts = want; lm.innerHTML = dictLangs().map(c => '<button type="button" data-l="' + c + '">' + dFlag(c) + '<span class="notr">' + esc(dlName(c)) + (c !== 'pali' && LG[c] && LG[c][2] !== LG[c][1] ? ' <small>' + esc(LG[c][2]) + '</small>' : '') + '</span></button>').join(''); }
      lm.querySelectorAll('[data-l]').forEach(b => b.classList.toggle('on', b.dataset.l === l));
      const sel = S.dt.target === 'sel' && S.dt.sel.length;
      $('dict-target').innerHTML = '<span>' + (sel ? 'Select' : 'All') + '</span><i>▾</i>'; $('dict-target').dataset.v = sel ? 'sel' : 'all';
      $('dict-tmenu').querySelectorAll('[data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === (sel ? 'sel' : 'all')));
      const mo = MORE_O.find(o => o[0] === S.dictMore);
      $('dict-more').innerHTML = '<span>' + esc(mo[1]) + '</span><i>▾</i>'; $('dict-more').dataset.v = S.dictMore;
      $('dict-mmenu').querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === S.dictMore));
      const chip = $('dict-chip'), n = S.dt.sel.length, ck = sel ? n + '|' + S.dt.sel.map(itemKey).join(',') : '';
      if (chip.dataset.k !== ck) {
        chip.dataset.k = ck;
        chip.innerHTML = sel ? '<button type="button" class="tg-chip"><span>' + esc(nBooks(n)) + '</span></button><button type="button" class="tg-chipx" title="Search all texts" aria-label="Search all texts">×</button>' : '';
        const cb = chip.querySelector('.tg-chip'); if (cb) cb.onclick = () => tgOpen('sel');
        const cx = chip.querySelector('.tg-chipx'); if (cx) cx.onclick = () => { S.dt.target = 'all'; tgChanged(); };
      }
    }

    /* the Target panel */
    let tgIsOpen = false, tgPt = 'find';
    const tgHiR = new Set(), tgHiS = new Set();
    let tgFlash = null;
    function tgLoadCat(done) {
      if (window.NISSAYA_CATALOG) return done();
      let sc = document.getElementById('tg-cat');
      if (!sc) { sc = document.createElement('script'); sc.id = 'tg-cat'; sc.src = 'data/catalog.js'; document.head.appendChild(sc); }
      sc.addEventListener('load', () => { TG = null; done(); }); sc.addEventListener('error', () => done());
    }
    function tgChanged() {                                         // the selection is the target at once
      if (S.dt.target === 'sel' && !S.dt.sel.length) S.dt.target = 'all';
      save(); tgPaintHead();
      if (S.mode === 'dict') { openKey = null; renderDictResults(); const v = $('dict-view'); if (v && !openKey) v.innerHTML = '<div class="dhint big">' + esc(uiT('Search on the left. Click an entry to see every meaning and where it is used; click a place to open it in the reader.')) + '</div>'; }
      tgRender();
    }
    function tgOpen(pt) {
      tgPt = pt === 'sel' ? 'sel' : 'find';
      tgLoadCat(() => {
        let pop = $('tg-pop');
        if (!pop) { pop = document.createElement('div'); pop.dataset.r = 'tg-pop'; pop.className = 'tg-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Dictionary target'); document.body.appendChild(pop); tgShell(pop); }
        tgIsOpen = true; if (S.dt.sel.length) S.dt.target = 'sel';
        tgPlace(); pop.classList.add('show'); document.body.classList.add('tg-open'); tgChanged();
        if (!narrow() || tgPt === 'find') { const i = pop.querySelector('.tg-sq'); if (i && S.dt.how === 'search' && !narrow()) setTimeout(() => i.focus(), 60); }
      });
    }
    function tgClose() { tgIsOpen = false; const p = $('tg-pop'); if (p) p.classList.remove('show'); document.body.classList.remove('tg-open'); tgGreyHide(); tgPaintHead(); }
    function tgPlace() {                                           // computer: over the main window, right of the left panel
      const pop = $('tg-pop'); if (!pop) return;
      if (narrow()) { pop.style.left = pop.style.top = ''; return; }
      const a = document.querySelector('aside'), r = a ? a.getBoundingClientRect() : { right: 290, top: 64 };
      pop.style.left = Math.round(r.right) + 'px'; pop.style.top = Math.round(r.top) + 'px';
    }
    window.addEventListener('resize', () => { if (tgIsOpen) { tgPlace(); tgRender(); } });
    const GREYBOX = () => '<label class="tg-grey"><input type="checkbox" data-r="tg-grey"' + (S.dt.grey ? ' checked' : '') + '> <span>Also list books not in the reader yet (grey)</span></label>';
    function tgShell(pop) {
      // Jansen 24 Dec 22:15: Done only at the bottom right (pressed after the Selected list is complete)
      pop.innerHTML = '<div class="tg-h"><h2>Dictionary target</h2><span class="tg-live" data-r="tg-live"></span><button type="button" class="tg-x" data-r="tg-x" aria-label="Close">×</button></div>' +
        '<div class="tg-ptabs"><button type="button" data-pt="find">Find books</button><button type="button" data-pt="sel"><span>Selection</span> <b class="tg-badge" data-r="tg-badge"></b></button></div>' +
        '<div class="tg-split" data-r="tg-split">' +
        '<section class="tg-find" data-pane="find"><div class="tg-fh"><h3>Find books</h3><div class="tg-seg" role="tablist"><button type="button" data-how="search">Search</button><button type="button" data-how="lists">Lists</button><button type="button" data-how="tree">Tree</button></div></div>' +
        '<div class="tg-fc">' +
        '<div class="tg-m" data-mc="search">' + GREYBOX() + '<div class="tg-sbox"><input type="search" class="tg-sq" data-r="tg-q" aria-label="Find a book"><select class="tg-more" data-r="tg-more" aria-label="More" title="More">' + MORE_O.map(o => '<option value="' + o[0] + '">' + esc(o[1]) + '</option>').join('') + '</select></div><div class="tg-shint" data-r="tg-shint"></div><div class="tg-sbar" data-r="tg-sbar"></div><div class="tg-list" data-r="tg-slist"></div></div>' +
        '<div class="tg-m" data-mc="lists">' + GREYBOX() + '<div class="tg-dd" data-r="tg-dd"></div><div class="tg-prev" data-r="tg-prev"></div></div>' +
        '<div class="tg-m" data-mc="tree">' + GREYBOX() + '<div class="tg-tree" data-r="tg-tree"></div></div>' +
        '</div></section>' +
        '<div class="tg-handle" data-r="tg-handle"></div>' +
        '<section class="tg-selp" data-pane="sel"><div class="tg-fh"><h3>Selection</h3><small>Click a book to highlight it; → and ← move the highlighted books. A double-click moves one at once.</small></div>' +
        '<div class="tg-boxes">' +
        '<div class="tg-bcol"><div class="tg-bh"><b>Resources</b><span class="tg-cnt" data-r="tg-cr"></span></div><div class="tg-box" data-r="tg-res" data-b="r"></div>' +
        '<div class="tg-bf"><button type="button" data-a="allr">Select all</button><button type="button" data-a="noner">Select none</button></div></div>' +
        '<div class="tg-arrows"><button type="button" class="tg-arr" data-a="right" title="Move the highlighted books to Selected"><span class="tg-ar-d">→</span><span class="tg-ar-p">↓</span></button><button type="button" class="tg-arr" data-a="left" title="Move the highlighted books back to Resources"><span class="tg-ar-d">←</span><span class="tg-ar-p">↑</span></button></div>' +
        '<div class="tg-bcol"><div class="tg-bh"><b>Selected</b><span class="tg-cnt" data-r="tg-cs"></span></div><div class="tg-box sel" data-r="tg-sel" data-b="s"></div>' +
        '<div class="tg-bf"><button type="button" data-a="alls">Select all</button><button type="button" data-a="nones">Select none</button></div></div>' +
        '</div><div class="tg-sum" data-r="tg-sum"></div></section>' +
        '</div><div class="tg-foot"><span class="tg-sum2" data-r="tg-sum2"></span><button type="button" class="tg-done" data-r="tg-done">Done</button></div><div class="tg-greypop" data-r="tg-greypop" role="dialog" hidden></div>';
      pop.querySelectorAll('[data-r="tg-done"], [data-r="tg-x"]').forEach(b => b.onclick = tgClose);
      pop.querySelectorAll('[data-pt]').forEach(b => b.onclick = () => { tgPt = b.dataset.pt; tgRender(); });
      pop.querySelectorAll('[data-how]').forEach(b => b.onclick = () => { S.dt.how = b.dataset.how; save(); tgRender(); });
      pop.addEventListener('change', e => {
        if (e.target.matches('[data-r="tg-grey"]')) { S.dt.grey = e.target.checked; save(); tgRender(); }
        if (e.target.matches('[data-r="tg-more"]')) tgSetMore(e.target.value);
      });
      const q = pop.querySelector('[data-r="tg-q"]');
      q.value = S.dt.q || ''; q.addEventListener('input', () => { S.dt.q = q.value; save(); tgRender(); });
      pop.addEventListener('click', e => {
        const a = e.target.closest('[data-a]'); if (!a) { if (!e.target.closest('.tg-greypop, [data-grey]')) tgGreyHide(); return; }
        const A = a.dataset.a;
        if (A === 'right' || A === 'left') return tgMove(A);
        if (A === 'allr') S.dt.res.forEach(it => tgHiR.add(itemKey(it)));
        if (A === 'noner') tgHiR.clear();
        if (A === 'alls') S.dt.sel.forEach(it => tgHiS.add(itemKey(it)));
        if (A === 'nones') tgHiS.clear();
        if (A === 'addall') { const M = bookMatcher(S.dt.q); tgAdd(tgHits(M).filter(n => n.parts.length).map(n => ({ k: n.id, L: S.dt.layer }))); return; }
        tgRender();
      });
      const split = pop.querySelector('[data-r="tg-split"]'), handle = pop.querySelector('[data-r="tg-handle"]');
      handle.addEventListener('pointerdown', e => {
        handle.setPointerCapture(e.pointerId);
        const r = split.getBoundingClientRect();
        const mv = ev => { split.style.setProperty('--tgh', Math.max(170, Math.min(r.height - 150, r.bottom - ev.clientY)) + 'px'); };
        const up = () => { handle.removeEventListener('pointermove', mv); handle.removeEventListener('pointerup', up); };
        handle.addEventListener('pointermove', mv); handle.addEventListener('pointerup', up);
      });
    }
    function tgAdd(items) {                                        // "Add to list": into Resources, never twice
      const fresh = items.filter(it => tg().N[it.k] && tgItemUnits(it).length && !tgHas(S.dt.res, it) && !tgHas(S.dt.sel, it));
      fresh.forEach(it => S.dt.res.push(it));
      tgFlash = new Set(fresh.map(itemKey)); setTimeout(() => { tgFlash = null; tgRender(); }, 1400);
      toast(fresh.length ? (fresh.length === 1 ? 'Added to Resources: {1}'.replace('{1}', tgText(fresh[0])) : '{1} books added to Resources'.replace('{1}', fresh.length)) : 'Already in the list');
      save(); tgRender();
      const bd = $('tg-badge'); if (bd && fresh.length) { bd.classList.remove('pulse'); void bd.offsetWidth; bd.classList.add('pulse'); }
    }
    function tgMove(dir) {                                         // → Resources to Selected, ← back
      const [from, to, hi] = dir === 'right' ? [S.dt.res, S.dt.sel, tgHiR] : [S.dt.sel, S.dt.res, tgHiS];
      const go = from.filter(it => hi.has(itemKey(it)));
      if (!go.length) { toast('Click a book first'); return; }
      go.forEach(it => { from.splice(from.indexOf(it), 1); to.push(it); });
      hi.clear(); tgFlash = new Set(go.map(itemKey)); setTimeout(() => { tgFlash = null; tgRender(); }, 1200);
      S.dt.target = S.dt.sel.length ? 'sel' : 'all';
      tgChanged();
    }
    const tgVisible = n => S.dt.grey || n.parts.length > 0;
    const tgLayerOk = n => !S.dt.layer || n.kind === 'pitaka' || (n.parts.length ? n.parts.some(u => unitLayer(u) === S.dt.layer) : S.dt.grey && n.kind !== 'part');
    const tgHits = M => M && !M.bad ? tg().order.filter(n => n.kind !== 'pitaka' && tgVisible(n) && tgLayerOk(n) && M.test(n.hay)).slice(0, 300) : [];
    function tgGrey(n, anchor) {                                   // a book not in the reader yet: a short note
      const g = $('tg-greypop'), pop = $('tg-pop'); if (!g || !pop) return;
      g.innerHTML = '<button type="button" class="tg-gx" aria-label="Close">×</button><div class="tg-gn notr">' + esc((n.kind === 'chapter' ? n.nk + ' ' + n.n + ' ' : '') + n.name) + '</div><p>' + esc(GREY_MSG) + '</p>';
      g.hidden = false;
      const pr = pop.getBoundingClientRect(), r = anchor.getBoundingClientRect(), w = Math.min(330, pr.width - 24);
      g.style.width = w + 'px'; g.style.left = Math.max(12, Math.min(pr.width - w - 12, r.left - pr.left + 20)) + 'px';
      let y = r.bottom - pr.top + 6; if (y + g.offsetHeight > pr.height - 10) y = Math.max(10, r.top - pr.top - g.offsetHeight - 6); g.style.top = y + 'px';
      g.querySelector('.tg-gx').onclick = tgGreyHide;
    }
    function tgGreyHide() { const g = $('tg-greypop'); if (g) g.hidden = true; }
    const tgCount = n => n.kind === 'part' ? '' : n.parts.length ? String(n.parts.length) : '';
    function tgRow(n, M, inner) {                                  // one row of the Search list or the tree
      const ok = n.parts.length > 0 && n.kind !== 'pitaka', it = { k: n.id, L: S.dt.layer }, inL = ok && (tgHas(S.dt.res, it) || tgHas(S.dt.sel, it));
      const btn = ok ? (inL ? '<span class="tg-in" title="In the list">✓</span>' : '<button type="button" class="tg-add" data-add="' + esc(n.id) + '" title="Add to list"><i>＋</i><span class="tg-addt">Add to list</span></button>') : '<span class="tg-add0"></span>';
      return inner(ok, btn);
    }
    function tgRender() {
      const pop = $('tg-pop'); if (!pop || !tgIsOpen) return;
      tg();
      const nar = narrow();
      pop.classList.toggle('phone', nar);
      pop.querySelectorAll('[data-pt]').forEach(b => b.classList.toggle('on', b.dataset.pt === tgPt));
      pop.querySelectorAll('[data-pane]').forEach(p => p.classList.toggle('on', !nar || p.dataset.pane === tgPt));
      pop.querySelectorAll('[data-how]').forEach(b => b.classList.toggle('on', b.dataset.how === S.dt.how));
      pop.querySelectorAll('[data-mc]').forEach(c => c.classList.toggle('on', c.dataset.mc === S.dt.how));
      pop.querySelectorAll('[data-r="tg-grey"]').forEach(c => { c.checked = S.dt.grey; });
      const n = S.dt.sel.length, tot = S.dt.res.length + n;
      $('tg-live').textContent = n ? 'searching {1} now'.replace('{1}', nBooks(n)) : 'searching all texts';
      $('tg-badge').textContent = tot;
      const units = new Set(S.dt.sel.flatMap(tgItemUnits));
      const sum = n ? 'The dictionary searches {1}: {2}.'.replace('{1}', nBooks(n)).replace('{2}', nParts(units.size)) : 'Nothing selected: the dictionary searches all texts.';
      $('tg-sum').textContent = sum; $('tg-sum2').textContent = sum;
      /* Search */
      if (S.dt.how === 'search') {
        const q = $('tg-q'), mo = $('tg-more');
        if (q.value !== (S.dt.q || '')) q.value = S.dt.q || '';
        mo.value = S.dictMore;
        q.placeholder = S.dictMore === 'rx' ? 'Regular expression, e.g. ^DN (1|16)\\b' : S.dictMore === 'wild' ? 'Wildcards, e.g. brahm*sutta or DN ?' : 'A few letters, e.g. brahm, DN 1, sīla…';
        const M = bookMatcher(S.dt.q), hint = $('tg-shint'), bar = $('tg-sbar'), list = $('tg-slist');
        pop.querySelector('.tg-sbox').classList.toggle('bad', !!(M && M.bad));
        hint.textContent = M && M.bad ? M.bad : S.dictMore === 'wild' ? 'Wildcards: * = any letters, ? = one letter. Marks are optional (ā = a).' : S.dictMore === 'rx' ? 'Regular expression (JavaScript). Marks are optional (ā = a).' : '';
        if (!M || M.bad) { bar.innerHTML = ''; list.innerHTML = M ? '' : '<div class="tg-empty">Type a few letters of a book, a chapter or a part.</div>'; }
        else {
          const hits = tgHits(M), addable = hits.filter(h => h.parts.length);
          bar.innerHTML = '<span>' + esc('{1} found'.replace('{1}', hits.length + (hits.length === 300 ? '+' : ''))) + '</span>' + (addable.length > 1 ? '<button type="button" class="tg-btn sm" data-a="addall"><i>＋</i> <span>Add all found</span></button>' : '');
          list.innerHTML = hits.length ? hits.map(h => tgRow(h, M, (ok, btn) => '<div class="tg-hit tg-t-' + h.kind + (ok ? '' : ' grey') + '" data-id="' + esc(h.id) + '"' + (ok ? '' : ' data-grey="1"') + '><div class="tg-hit-t">' + tgLabel({ k: h.id, L: '' }, { hl: s => hlText(s, M), full: true }) +
            '<div class="tg-hit-p">' + (ok ? '' : '<span>not in the reader yet</span>') + '</div></div>' + btn + '</div>')).join('') : '<div class="tg-empty">Nothing found.</div>';
        }
      }
      /* Lists: Piṭaka › Nikāya › Book › Chapter › Part, and Layer */
      if (S.dt.how === 'lists') tgLists();
      /* Tree */
      if (S.dt.how === 'tree') {
        const row = x => {
          if (!tgVisible(x) || !tgLayerOk(x)) return '';
          const open = S.dt.open ? S.dt.open.includes(x.id) : false, kids = open ? x.kids.map(row).join('') : '';
          const gy = !x.parts.length;                                // grey = not in the reader yet (a Piṭaka row is never grey)
          return tgRow(x, null, (ok, btn) => '<div class="tg-row tg-t-' + x.kind + (gy ? ' grey' : '') + '" data-id="' + esc(x.id) + '"><div class="tg-row-h"' + (gy ? ' data-grey="1"' : '') + '>' +
            (x.kids.length && x.kids.some(k => tgVisible(k)) ? '<button type="button" class="tg-tw' + (open ? ' open' : '') + '" aria-label="Open">▸</button>' : '<span class="tg-tw0"></span>') +
            '<span class="tg-row-n">' + tgLabel({ k: x.id, L: '' }, { full: true, bare: true }).replace(/ <span class="tg-np">.*$/, '') + '</span><span class="tg-row-c">' + tgCount(x) + '</span>' + btn + '</div>' + (kids ? '<div class="tg-kids">' + kids + '</div>' : '') + '</div>');
        };
        if (!S.dt.open) S.dt.open = ['P:SUT', 'N:DN'];
        $('tg-tree').innerHTML = tg().roots.map(row).join('') || '<div class="tg-empty">Nothing found.</div>';
      }
      /* Resources and Selected */
      const li = (it, hi) => '<div class="tg-li tg-t-' + (it.L && tg().N[it.k] && tg().N[it.k].kind !== 'part' ? 'layer' : (tg().N[it.k] || {}).kind) + (hi.has(itemKey(it)) ? ' hi' : '') + (tgFlash && tgFlash.has(itemKey(it)) ? ' flash' : '') + '" data-k="' + esc(itemKey(it)) + '" role="option" aria-selected="' + hi.has(itemKey(it)) + '" tabindex="0">' + tgLabel(it) + '</div>';
      $('tg-res').innerHTML = S.dt.res.length ? S.dt.res.map(it => li(it, tgHiR)).join('') : '<div class="tg-bempty">Books you add with “Add to list” come here.</div>';
      $('tg-sel').innerHTML = n ? S.dt.sel.map(it => li(it, tgHiS)).join('') : '<div class="tg-bempty">' + esc(nar ? 'Click books in Resources and press ↓. The dictionary will search only these.' : 'Click books in Resources and press →. The dictionary will search only these.') + '</div>';
      $('tg-cr').textContent = S.dt.res.length + '/' + tot; $('tg-cs').textContent = n + '/' + tot;
      [[$('tg-res'), tgHiR, 'right'], [$('tg-sel'), tgHiS, 'left']].forEach(([box, hi, dir]) => box.querySelectorAll('.tg-li').forEach(r => {
        r.onclick = () => { const k = r.dataset.k; hi.has(k) ? hi.delete(k) : hi.add(k); tgRender(); };
        r.ondblclick = () => { hi.clear(); hi.add(r.dataset.k); tgMove(dir); };
        r.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); r.click(); } };
      }));
      // rows: add, fold, grey note
      pop.querySelectorAll('.tg-add[data-add]').forEach(b => b.onclick = e => { e.stopPropagation(); tgAdd([{ k: b.dataset.add, L: S.dt.layer }]); });
      pop.querySelectorAll('.tg-tw').forEach(b => b.onclick = e => { e.stopPropagation(); const id = b.closest('[data-id]').dataset.id, o = S.dt.open; const i = o.indexOf(id); i >= 0 ? o.splice(i, 1) : o.push(id); save(); tgRender(); });
      pop.querySelectorAll('.tg-row-n').forEach(b => b.onclick = e => { const r = b.closest('[data-id]'), x = tg().N[r.dataset.id]; if (x && !x.parts.length) { e.stopPropagation(); tgGrey(x, b); } const t = r.querySelector(':scope > .tg-row-h > .tg-tw'); if (t && (x.parts.length || !x.kids.length || true)) t.click(); });
      pop.querySelectorAll('.tg-hit.grey').forEach(r => r.onclick = e => { e.stopPropagation(); tgGrey(tg().N[r.dataset.id], r); });
    }
    function tgLists() {
      const D = S.dt.dd, box = $('tg-dd'), prev = $('tg-prev'), N = tg().N;
      const opt = (v, t, cur, grey) => '<option value="' + esc(v) + '"' + (v === cur ? ' selected' : '') + (grey ? ' class="grey"' : '') + '>' + esc(t) + '</option>';
      const vis = x => tgVisible(x) && tgLayerOk(x), ny = x => x.parts.length ? '' : ' · ' + 'not yet';
      const pits = tg().roots.filter(vis);
      if (!N[D.pit] || !vis(N[D.pit])) D.pit = pits.length ? (pits.find(p => p.parts.length) || pits[0]).id : '';
      const nks = N[D.pit] ? N[D.pit].kids.filter(vis) : [];
      if (D.nk && (!N[D.nk] || !nks.includes(N[D.nk]))) D.nk = '';
      const nk = N[D.nk], books = nk ? nk.kids.filter(k => k.kind === 'book' && vis(k)) : [];
      const flatB = books.flatMap(b => b.kids.some(k => k.kind === 'book') ? b.kids.filter(k => k.kind === 'book' && vis(k)) : [b]);
      if (D.bk && !flatB.some(b => b.id === D.bk)) D.bk = '';
      const bOpts = books.map(b => b.kids.some(k => k.kind === 'book') ? '<optgroup label="' + esc(b.name) + '">' + b.kids.filter(k => k.kind === 'book' && vis(k)).map(v => opt(v.id, v.name + (v.sub ? ' (' + v.sub + ')' : '') + ny(v), D.bk, !v.parts.length)).join('') + '</optgroup>' : opt(b.id, b.name + (b.sub ? ' (' + b.sub + ')' : '') + ny(b), D.bk, !b.parts.length)).join('');
      const bk = N[D.bk], chs = (bk ? bk.kids : nk && !books.length ? nk.kids : []).filter(k => k.kind === 'chapter' && vis(k));
      if (D.ch && !chs.some(c => c.id === D.ch)) D.ch = '';
      const ch = N[D.ch], pts = ch ? ch.kids.filter(vis) : [];
      if (D.pt && !pts.some(p => p.id === D.pt)) D.pt = '';
      const L = (k, t) => '<label><span>' + esc(t) + '</span>' + k + '</label>';
      box.innerHTML =
        L('<select data-d="pit">' + pits.map(p => opt(p.id, p.name + ny(p), D.pit, !p.parts.length)).join('') + '</select>', 'Piṭaka') +
        L('<select data-d="nk"' + (nks.length ? '' : ' disabled') + '>' + opt('', nks.length ? 'All Nikāyas' : '—', D.nk) + nks.map(x => opt(x.id, x.nk + ' · ' + x.name + ny(x), D.nk, !x.parts.length)).join('') + '</select>', 'Nikāya') +
        L('<select data-d="bk"' + (books.length ? '' : ' disabled') + '>' + opt('', books.length ? 'All books' : '—', D.bk) + bOpts + '</select>', 'Book') +
        L('<select data-d="ch"' + (chs.length ? '' : ' disabled') + '>' + opt('', chs.length ? 'All chapters' : '—', D.ch) + chs.map(c => opt(c.id, c.nk + ' ' + c.n + ' ' + c.name + ny(c), D.ch, !c.parts.length)).join('') + '</select>', 'Chapter') +
        L('<select data-d="pt"' + (pts.length ? '' : ' disabled') + '>' + opt('', pts.length ? 'All parts' : '—', D.pt) + pts.map(p => opt(p.id, p.name, D.pt)).join('') + '</select>', 'Part') +
        L('<select data-d="layer">' + TG_LAY.map(o => opt(o[0], o[1], S.dt.layer)).join('') + '</select>', 'Layer');
      box.querySelectorAll('select').forEach(s => { s.querySelectorAll('option.grey').forEach(o => { o.style.color = 'var(--muted)'; }); s.onchange = () => {
        const v = s.value, d = s.dataset.d;
        if (d === 'pit') { D.pit = v; D.nk = D.bk = D.ch = D.pt = ''; }
        if (d === 'nk') { D.nk = v; D.bk = D.ch = D.pt = ''; }
        if (d === 'bk') { D.bk = v; D.ch = D.pt = ''; }
        if (d === 'ch') { D.ch = v; D.pt = ''; }
        if (d === 'pt') D.pt = v;
        if (d === 'layer') S.dt.layer = v;
        save(); tgRender();
        const x = N[v]; if (x && !x.parts.length && d !== 'layer') tgGrey(x, s);
      }; });
      const sc = N[D.pt] || N[D.ch] || N[D.bk] || N[D.nk] || N[D.pit];
      if (!sc) { prev.innerHTML = '<div class="tg-empty">Choose a Nikāya.</div>'; return; }
      if (!sc.parts.length) { prev.innerHTML = '<div class="tg-empty grey" data-grey="1"><span class="notr">' + esc(sc.name) + '</span> · <span>not in the reader yet</span></div>'; return; }
      const it = { k: sc.id, L: S.dt.layer }, p = tgItemUnits(it), inL = tgHas(S.dt.res, it) || tgHas(S.dt.sel, it);
      prev.innerHTML = '<div class="tg-prevc tg-t-' + (it.L && sc.kind !== 'part' ? 'layer' : sc.kind) + '"><div class="tg-prevl">This adds</div><div class="tg-prevn">' + tgLabel(it, { full: true }) + '</div>' +
        '<ul class="notr">' + p.slice(0, 6).map(u => '<li>' + esc(unitCode(u)) + ' · ' + esc((tg().N['U:' + u] || {}).name || u) + '</li>').join('') + (p.length > 6 ? '<li>… +' + (p.length - 6) + '</li>' : '') + '</ul>' +
        (inL ? '<div class="tg-in">✓ <span>In the list</span></div>' : p.length ? '<button type="button" class="tg-btn" data-add="' + esc(sc.id) + '"><i>＋</i> <span>Add to list</span></button>' : '<div class="tg-empty">Nothing found.</div>') + '</div>';
      const b = prev.querySelector('[data-add]'); if (b) b.onclick = () => tgAdd([it]);
    }

    /* ---------------- toast and feedback ---------------- */
    function toast(msg) { const t = $('toast'); if (!t) return; t.textContent = msg; t.classList.add('show'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), 3200); }
    let fbExtra = '', fbAbout = '';
    const whereReading = () => T.title + ' · p. ' + T.pages[S.page] + (fbExtra ? ' · ' + fbExtra : '');
    function openFeedback(extra, about) {
      const f = $('feedback'); if (!f) return;
      fbExtra = extra || ''; fbAbout = about || '';
      const ab = $('fb-about');
      if (ab) {
        ab.hidden = !fbAbout;
        ab.innerHTML = fbAbout ? '<div class="fa-h">About this ' + esc(fbExtra.split(' ')[0]) + ' <button type="button" class="fa-x" title="Remove">×</button></div><div class="fa-q ' + pcls() + '">' + esc(fbAbout).replace(/\n/g, '<br><span class="' + tcls() + '">') + (fbAbout.includes('\n') ? '</span>' : '') + '</div>' : '';
        const x = ab.querySelector('.fa-x'); if (x) x.onclick = () => { fbAbout = ''; fbExtra = ''; ab.hidden = true; const c = $('fb-ctx-text'); if (c) c.textContent = whereReading(); };
      }
      const ctx = $('fb-ctx-text'); if (ctx) ctx.textContent = whereReading();
      const st = $('fb-status'); if (st) { st.textContent = ''; st.className = ''; }
      f.classList.add('show');
      const n = $('fb-name'); if (n) setTimeout(() => (n.value ? $('fb-msg') : n).focus(), 30);
    }
    function bindFeedback() {
      const f = $('feedback'); if (!f) return;
      const msg = $('fb-msg'), cnt = $('fb-count');
      const upd = () => { if (cnt) cnt.textContent = msg.value.length + ' / 3000'; };
      msg.addEventListener('input', upd); upd();
      $$('fb-close').forEach(b => b.addEventListener('click', () => f.classList.remove('show')));
      f.addEventListener('click', e => { if (e.target === f) f.classList.remove('show'); });
      const opened = Date.now();
      $('fb-form').addEventListener('submit', async e => {
        e.preventDefault();
        const st = $('fb-status'), name = $('fb-name').value.trim(), email = $('fb-email').value.trim(), text = msg.value.trim(), hp = $('fb-hp') ? $('fb-hp').value : '';
        if (!name) { st.textContent = 'Please write a name (any name is fine).'; st.className = 'err'; return; }
        if (!text) { st.textContent = 'Please write a message.'; st.className = 'err'; return; }
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { st.textContent = 'This email address looks incomplete. Leave it empty if you do not need a reply.'; st.className = 'err'; return; }
        if (hp || Date.now() - opened < 2500) { st.textContent = 'Thank you.'; return; }
        const incl = $('fb-ctx'), where = (!incl || incl.checked) ? whereReading() : '';
        const data = { name, email, message: text, where, about: (!incl || incl.checked) ? fbAbout : '', page: location.pathname.split('/').pop(), sentAt: new Date().toISOString() };
        if (cfg.feedbackEndpoint) {
          st.textContent = 'Sending…'; st.className = '';
          try { await fetch(cfg.feedbackEndpoint, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(data) }); st.textContent = 'Thank you! Your message was sent.'; st.className = 'ok'; msg.value = ''; upd(); }
          catch (err) { st.textContent = 'Could not send just now. Please try again later.'; st.className = 'err'; }
        } else {
          const body = encodeURIComponent(text + '\n\n— ' + name + (email ? ' <' + email + '>' : '') + (where ? '\nReading: ' + where : '') + (data.about ? '\nAbout:\n' + data.about : ''));
          st.innerHTML = 'The form is not connected on this page. <a href="mailto:help@aidbuddhism.com?subject=' + encodeURIComponent('Nissaya Reader feedback') + '&body=' + body + '">Send it with my email program instead</a>'; st.className = 'ok';
        }
      });
    }

    function swipeFx(dir) { const tx = $('text'); if (!tx) return; tx.classList.remove('sw-left', 'sw-right'); void tx.offsetWidth; tx.classList.add('sw-' + dir); }
    /* About Project, Updates and news, Donors and Donations, Credits: shown in the main window, never a different site */
    function openSub(k) { if (!(window.NISSAYA_SUB || {})[k]) return; S.mode = 'sub'; S.sub = k; save(); document.body.classList.remove('books-open'); hidePopup(); render(); const v = $('sub-view'); if (v) v.scrollTop = 0; }
    /* Msg 23 (Jansen): "Rules This Project Followed" and "Project History" open from two buttons at the bottom of About
       Project; they are not tabs of their own: the tab row and the left panel leave them out and show About Project as
       the open tab while one of them is read. */
    const SUB_CHILD = { rules: 'about', history: 'about', docs: 'about' };   /* 24 Dec 2026: "Further Documentation", the third button */
    const subTab = k => SUB_CHILD[k] || k;
    function renderSub() {
      const v = $('sub-view'), D = window.NISSAYA_SUB || {}; if (!v) return;
      const k = D[S.sub] ? S.sub : 'about', tab = subTab(k);
      v.innerHTML = '<nav class="subtabs2"><button type="button" class="rd" data-back="1">' + esc(uiS('← Back to the text', '← Back to the text')) + '</button>' +   // Msg 37: the project pages are not translated by ui.js (.subview), so the button takes its word from the interface pack
        Object.keys(D).filter(x => !SUB_CHILD[x]).map(x => '<button type="button" data-sub="' + x + '"' + (x === tab ? ' class="on" aria-current="page"' : '') + '>' + esc(D[x].title) + '</button>').join('') + '</nav>' +
        '<article class="subpage"><h1>' + esc(D[k].title) + '</h1>' + D[k].html + '</article>';
      v.querySelectorAll('[data-sub]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); openSub(b.dataset.sub); }));
      v.querySelector('[data-back]').onclick = () => { S.mode = 'reader'; save(); render(); };
      $$('sub-link').forEach(a => a.classList.toggle('on', a.dataset.sub === tab));
    }
    function render() {
      T = TEXTS[S.text];
      if (RA.on && S.mode !== 'reader') raStop(true);                 // Msg 23: reading stops when the dictionary or a project page opens
      pickLang(); ensureLang();
      syncControls(); renderBooks(); applyFs();
      $$('sub-link').forEach(a => a.classList.toggle('on', S.mode === 'sub' && a.dataset.sub === subTab(S.sub)));
      if (S.mode === 'sub') renderSub(); else if (S.mode === 'reader') renderReader(); else { renderDictResults(); const v = $('dict-view'); if (openKey) openEntry(openKey); else if (v && !v.innerHTML.trim()) v.innerHTML = '<div class="dhint big">Search on the left. Click an entry to see every meaning and where it is used; click a place to open it in the reader.</div>'; }
      renderPanel();
    }

    const gb = $('guide-body');
    if (gb) {
      gb.innerHTML = helpHtml(V);
      // Msg 37 (Jansen, 25 Dec 2026): the voice help is also on the help page, at its bottom
      gb.insertAdjacentHTML('beforeend', '<h3 class="vh-hph">' + esc(VH.hpH) + '</h3><p class="vh-hpp">' + esc(VH.hpP) + '</p><p><button type="button" class="st-btn" data-r="vh-open">' + esc(VH.setBtn) + '</button></p>');
      gb.querySelector('[data-r="vh-open"]').onclick = () => { showGuide(false); vhOpen(); };
      gb.querySelectorAll('details.hp').forEach(d => d.addEventListener('toggle', () => {
        if (!d.open) return;
        gb.querySelectorAll('details.hp[open]').forEach(o => { if (o !== d) o.open = false; });   // one point open at a time
        const box = d.querySelector('.hp-gif');
        // Msg 22 (Jansen): the phone layout shows the phone films (help/phone/<id>.gif); the computer film if one is missing
        if (!d.dataset.gif) return;                          // Msg 35: a point that is only text
        const gif = d.dataset.gif + '.gif?' + Date.now();   // restarts the animation
        /* Msg 37: the films in the interface language where they are recorded (help/vi/…, build/make_help_gifs.js --ui=vi),
           else the English ones; the phone film first in the phone layout, else the computer film */
        const ul = uiLang(), ph = narrow() ? 'phone/' : '', HELP_UI = ['vi'];   // the interface languages with their own films
        const srcs = [ul !== 'en' && HELP_UI.includes(ul) ? 'help/' + ul + '/' + ph + gif : '', 'help/' + ph + gif, ph ? 'help/' + gif : ''].filter(Boolean);
        box.innerHTML = '<img src="' + srcs[0] + '" alt="How it is done: ' + esc(d.querySelector('b').textContent) + '">';
        const im = box.querySelector('img'); let si = 0; im.onerror = () => { si++; if (srcs[si]) im.src = srcs[si]; else im.onerror = null; };
      }));
    }
    bind(); render();
    return { state: S, render, jump, openFeedback };
  }
  window.NissayaReader6 = { init, MULATIKA };
})();
