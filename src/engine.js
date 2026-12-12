(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.OdiaEngine = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  const H = '\u0B4D';
  const ZWNJ = '\u200C';
  const NUKTA = '\u0B3C';

  // Akruti English Phonetic key map: [normal, shift]
  const KM = {
    '`': ['\u0B13', '\u0B14'],
    '1': ['\u0B67', '!'],
    '2': ['\u0B68', '@'],
    '3': ['\u0B69', '\u0B15\u0B4D\u0B37'],
    '4': ['\u0B6A', '$'],
    '5': ['\u0B6B', '\u0B1E\u0B4D\u0B1C'],
    '6': ['\u0B6C', '^'],
    '7': ['\u0B6D', '&'],
    '8': ['\u0B6E', '\u0B19'],
    '9': ['\u0B6F', '('],
    '0': ['\u0B66', ')'],
    '-': ['', '\u0B1E'],
    '=': ['\u0B43', '\u0B43'],
    'q': ['\u0B09', '\u0B0A'],
    'w': ['\u0B0F', '\u0B10'],
    'e': ['\u0B47', '\u0B48'],
    'r': ['\u0B30', '\u0B3F'],
    't': ['\u0B24', '\u0B25'],
    'y': ['\u0B5F', ''],
    'u': ['\u0B41', '\u0B42'],
    'i': ['\u0B3F', '\u0B40'],
    'o': ['\u0B4B', '\u0B4C'],
    'p': ['\u0B2A', '\u0B2B'],
    '[': ['\u0B21', '\u0B22'],
    ']': ['\u0B3C', ''],
    'a': ['\u0B3E', '\u0B05'],
    's': ['\u0B38', '\u0B36'],
    'd': ['\u0B26', '\u0B27'],
    'f': ['', '\u0B2F'],
    'g': ['\u0B17', '\u0B18'],
    'h': ['\u0B39', '\u0B37'],
    'j': ['\u0B1C', '\u0B1D'],
    'k': ['\u0B15', '\u0B16'],
    'l': ['\u0B32', '\u0B33'],
    ';': ['\u0B2F', '\u0B03'],
    "'": ['\u0B1F', '\u0B20'],
    'z': ['\u0B07', '\u0B08'],
    'x': ['\u0B02', '\u0B01'],
    'c': ['\u0B1A', '\u0B1B'],
    'v': ['\u0B71', '\u0B21\u0B3C'],
    'b': ['\u0B2C', '\u0B2D'],
    'n': ['\u0B28', '\u0B23'],
    'm': ['\u0B2E', ''],
    ',': [',', '\u0B0B'],
    '.': ['\u0964', '\u0964'],
    '/': ['', '?'],
    ' ': [' ', ' ']
  };

  const FK = {
    '`': 0, '1': 0, '2': 1, '3': 2, '4': 3, '5': 3, '6': 4, '7': 4, '8': 5, '9': 6, '0': 7, '-': 7, '=': 7,
    'q': 0, 'w': 1, 'e': 2, 'r': 3, 't': 3, 'y': 4, 'u': 4, 'i': 5, 'o': 6, 'p': 7, '[': 7, ']': 7,
    'a': 0, 's': 1, 'd': 2, 'f': 3, 'g': 3, 'h': 4, 'j': 4, 'k': 5, 'l': 6, ';': 7, "'": 7,
    'z': 0, 'x': 1, 'c': 2, 'v': 3, 'b': 3, 'n': 4, 'm': 5, ',': 6, '.': 7, '/': 7, ' ': 8
  };

  const FCOL = ['#94a3b8', '#a78bfa', '#60a5fa', '#34d399', '#fbbf24', '#60a5fa', '#a78bfa', '#94a3b8', '#c8d0e0'];
  const FSVG = ['fl-lp', 'fl-lr', 'fl-lm', 'fl-li', 'fl-ri', 'fl-rm', 'fl-rr', 'fl-rp', null];
  const FNAME = ['L.Pinky', 'L.Ring', 'L.Middle', 'L.Index', 'R.Index', 'R.Middle', 'R.Ring', 'R.Pinky', 'Thumbs'];

  const IV = new Set('\u0B05\u0B06\u0B07\u0B08\u0B09\u0B0A\u0B0B\u0B0C\u0B0F\u0B10\u0B13\u0B14'.split(''));
  const MT = new Set('\u0B3E\u0B3F\u0B40\u0B41\u0B42\u0B43\u0B47\u0B48\u0B4B\u0B4C\u0B4D'.split(''));
  const CON = new Set('\u0B15\u0B16\u0B17\u0B18\u0B19\u0B1A\u0B1B\u0B1C\u0B1D\u0B1E\u0B1F\u0B20\u0B21\u0B22\u0B23\u0B24\u0B25\u0B26\u0B27\u0B28\u0B2A\u0B2B\u0B2C\u0B2D\u0B2E\u0B2F\u0B5F\u0B30\u0B32\u0B33\u0B38\u0B36\u0B37\u0B39\u0B71'.split(''));

  const isCon = (c) => CON.has(c);
  const isMT = (c) => MT.has(c);
  const isIV = (c) => IV.has(c);

  const ALL = [
    { lv: 'beg', n: 'Home Row', t: 'କ ଗ ହ ଜ ଲ ସ ଦ' },
    { lv: 'beg', n: 'Vowels A–U', t: 'ଅ ଆ ଇ ଈ ଉ ଊ' },
    { lv: 'beg', n: 'Vowels E–O', t: 'ଏ ଐ ଓ ଔ' },
    { lv: 'beg', n: 'Consonants 1', t: 'କ ଖ ଗ ଘ ଙ ଚ ଛ ଜ ଝ ଞ' },
    { lv: 'beg', n: 'Consonants 2', t: 'ତ ଥ ଦ ଧ ନ ପ ଫ ବ ଭ ମ' },
    { lv: 'beg', n: 'Consonants 3', t: 'ୟ ର ଲ ଳ ସ ଶ ଷ ହ' },
    { lv: 'beg', n: 'Numbers', t: '୧ ୨ ୩ ୪ ୫ ୬ ୭ ୮ ୯ ୦' },
    { lv: 'beg', n: 'AA Matra', t: 'କା ଗା ହା ଜା ଲା ସା ଦା' },
    { lv: 'beg', n: 'I/II Matra', t: 'କି କୀ ଗି ଗୀ ସି ସୀ ନି ନୀ' },
    { lv: 'beg', n: 'U/UU Matra', t: 'କୁ କୂ ଗୁ ଗୂ ସୁ ସୂ ନୁ ନୂ' },
    { lv: 'beg', n: 'E/AI Matra', t: 'କେ କୈ ଗେ ଗୈ ସେ ସୈ ନେ ନୈ' },
    { lv: 'beg', n: 'O/AU Matra', t: 'କୋ କୌ ଗୋ ଗୌ ସୋ ସୌ ନୋ ନୌ' },
    { lv: 'int', n: 'All Matras', t: 'କା କି କୀ କୁ କୂ କୃ କେ କୈ କୋ କୌ' },
    { lv: 'int', n: 'Words 1', t: 'ଘର ଜଳ ନଦୀ ଆକାଶ ମାତା ପିତା' },
    { lv: 'int', n: 'Words 2', t: 'ଭୂମି ଗଛ ଫୁଲ ଫଳ ଜଳ ବାୟୁ' },
    { lv: 'int', n: 'Conjuncts', t: 'କ୍ତ ନ୍ତ ସ୍ତ ଦ୍ୱ ଶ୍ଚ' },
    { lv: 'int', n: 'Ra-Phala', t: 'ଗ୍ର ପ୍ର କ୍ର ଦ୍ର ବ୍ର ଶ୍ର' },
    { lv: 'int', n: 'Ya-Phala', t: 'କ୍ୟ ଗ୍ୟ ସ୍ୟ ବ୍ୟ ଦ୍ୟ' },
    { lv: 'int', n: 'Reph', t: 'ର୍କ ର୍ଗ ର୍ତ ର୍ଦ ର୍ପ' },
    { lv: 'int', n: 'Anusvara', t: 'କଂ ଗଂ ହଂ ସଂ ଜଂ ଦଂ' },
    { lv: 'int', n: 'Sentence 1', t: 'ଓଡ଼ିଆ ଆମ ମାତୃଭାଷା ।' },
    { lv: 'int', n: 'Sentence 2', t: 'ଜ୍ଞାନ ହିଁ ଶକ୍ତି ।' },
    { lv: 'int', n: 'Sentence 3', t: 'ଶ୍ରମ ହିଁ ଧର୍ମ ।' },
    { lv: 'int', n: 'Sentence 4', t: 'ଜଳ ହିଁ ଜୀବନ ।' },
    { lv: 'exp', n: 'ଭାରତ ସଂସ୍କୃତି', t: 'ଭାରତ ଏକ ବିଶାଳ ଓ ବିବିଧ ସଂସ୍କୃତିର ଦେଶ । ଏ ବିଭିନ୍ନତା ମଧ୍ୟରେ ଏକତା ।' },
    { lv: 'exp', n: 'ଜଗନ୍ନାଥ ଧାମ', t: 'ପୁରୀ ସ୍ଥିତ ଜଗନ୍ନାଥ ମନ୍ଦିର ଭାରତର ଏକ ପ୍ରସିଦ୍ଧ ଚାର ଧାମ ।' },
    { lv: 'exp', n: 'ଓଡ଼ିଶା ଐତିହ୍ୟ', t: 'ଓଡ଼ିଶୀ ନୃତ୍ୟ ଓ ଜଗ ବିଖ୍ୟାତ କୋଣାର୍କ ଆମ ଓଡ଼ିଶାର ଅହଂକାର ।' },
    { lv: 'exp', n: 'ଦୟା ଓ ପ୍ରେମ', t: 'ଦୟା ଓ ନିଃସ୍ୱାର୍ଥ ପ୍ରେମ ହିଁ ସବୁଠୁ ବଡ଼ ଧର୍ମ ।' },
    { lv: 'exp', n: 'ସ୍ୱପ୍ନ ଓ ଲକ୍ଷ୍ୟ', t: 'ଉଚ୍ଚ ସ୍ୱପ୍ନ ଦେଖ ଓ ଦୃଢ଼ ଲକ୍ଷ୍ୟ ସ୍ଥିର କର ।' },
    { lv: 'exp', n: 'ମଣିଷ ସ୍ୱଭାବ', t: 'ମଣିଷ ସ୍ୱଭାବ ଦ୍ୱାରା ଏକ ସ୍ନେହ ପ୍ରବଣ ପ୍ରାଣୀ ।' },
    { lv: 'exp', n: 'ମନ ଓ ଭାବନା', t: 'ମଣିଷର ମନ ଏକ ଅଦ୍ଭୁତ ଅସୀମ ଶକ୍ତି ।' },
    { lv: 'exp', n: 'ସାହସ ଓ ବଳ', t: 'ଯିଏ ଦୃଢ଼ ଭାବରେ ଆଗ ବଢ଼େ, ସଫଳତା ତା ପାଇଁ ।' },
    { lv: 'exp', n: 'ଜ୍ଞାନ ଓ ଆଲୋ', t: 'ଜ୍ଞାନ ହିଁ ଅଜ୍ଞାନ ଅନ୍ଧାରୁ ମୁକ୍ତି ଦେଉଥିବା ଆଲୋକ ।' },
    { lv: 'exp', n: 'ପ୍ରକୃତି ଓ ଜଳ', t: 'ସବୁଜ ଗଛ ଓ ନୀଳ ଆକାଶ ଆମ ଜୀବନ ଧାରଣର ଆଧାର ।' },
    { lv: 'exp', n: 'ମାଆ ଓ ସ୍ନେହ', t: 'ମାଆ ହେଉଛନ୍ତି ଈଶ୍ୱରଙ୍କ ଶ୍ରେଷ୍ଠ ଉପହାର ।' },
    { lv: 'exp', n: 'ଶ୍ରମ ଓ ସଫଳ', t: 'ନିଷ୍ଠା ଦ୍ୱାରା ଯେ କୌଣସି ଲକ୍ଷ୍ୟ ହାସଲ ।' },
    { lv: 'exp', n: 'DTP Conjuncts 1', t: 'ମଞ୍ଚେଶ୍ୱର କାଞ୍ଚନ ବାଞ୍ଛାନିଧି ମଞ୍ଜି ନିରଞ୍ଜନ' },
    { lv: 'exp', n: 'DTP Conjuncts 2', t: 'ପାର୍ଥସାରଥି କୁମ୍ଭକର୍ଣ୍ଣ ସୌହାର୍ଦ୍ଦ୍ୟ କ୍ଷୁବ୍ଧ ଉର୍ବର' },
    { lv: 'exp', n: 'DTP Conjuncts 3', t: 'କୋଷ୍ଠକାଠିନ୍ୟ ଆଣ୍ଠୁଗଣ୍ଠି ବୈଶିଷ୍ଟ୍ୟ ହୃଷ୍ଟପୃଷ୍ଠ ଅର୍ଦ୍ଧଳି' },
    { lv: 'exp', n: 'DTP Conjuncts 4', t: 'ଜନ୍ମେଞ୍ଜୟ ଧନଞ୍ଜୟ ସ୍ୱାସ୍ଥ୍ୟବସ୍ଥା ପରମ୍ପରା ଜହ୍ନମାମୁଁ' }
  ];

  function gsplit(s) {
    try {
      return [...new Intl.Segmenter('or', { granularity: 'grapheme' }).segment(s)].map((x) => x.segment);
    } catch (e) {
      return [...s];
    }
  }

  function lastCh(out) {
    for (let i = out.length - 1; i >= 0; i--) {
      if (out[i] !== ZWNJ) return out[i];
    }
    return '';
  }

  function createState() {
    return { out: '', halant: false, tot: 0, cor: 0, weak: {} };
  }

  function applyKey(state, k, sh, targetText) {
    const s = { ...state };
    if (k === 'Backspace') {
      const g = gsplit(s.out);
      if (g.length) {
        g.pop();
        s.out = g.join('');
      }
      s.halant = false;
      return s;
    }
    if (k === 'Enter') return s;
    if (k === ' ') {
      if (s.halant) {
        s.out += H;
        s.halant = false;
      } else {
        s.out += ' ';
      }
      return scoreStep(s, targetText);
    }
    if (sh && k === '7') {
      let idx = s.out.length - 1;
      while (idx >= 0 && (s.out[idx] === NUKTA || (isMT(s.out[idx]) && s.out[idx] !== H))) {
        idx--;
      }
      if (idx >= 0 && isCon(s.out[idx])) {
        let insertAt = idx;
        while (insertAt >= 2 && s.out[insertAt - 1] === H && isCon(s.out[insertAt - 2])) {
          insertAt -= 2;
        }
        s.out = s.out.slice(0, insertAt) + '\u0B30' + H + s.out.slice(insertAt);
      } else {
        s.out += '\u0B30' + H;
      }
      s.halant = false;
      return scoreStep(s, targetText);
    }
    if (sh && k === 'y') {
      s.out += H + '\u0B5F';
      s.halant = false;
      return scoreStep(s, targetText);
    }
    if (!sh && k === 'f') {
      if (isCon(lastCh(s.out))) s.halant = true;
      return s;
    }
    const m = KM[k];
    if (!m) return s;
    const ch = sh ? m[1] : m[0];
    if (!ch) return s;
    if (s.halant) {
      s.out += isCon(ch[0]) ? H + ch : ch;
      s.halant = false;
    } else if (ch === '\u0B3E' && lastCh(s.out) === '\u0B05') {
      // Akruti convention: Shift+A (ଅ) + a (ା) -> ଆ
      s.out = s.out.slice(0, -1) + '\u0B06';
    } else if (isMT(ch) && isIV(lastCh(s.out))) {
      s.out += ZWNJ + ch;
    } else {
      s.out += ch;
    }
    return scoreStep(s, targetText);
  }

  function scoreStep(s, targetText) {
    if (!targetText) return s;
    const tG = gsplit(targetText);
    const oG = gsplit(s.out);
    const pos = oG.length - 1;
    if (pos >= 0 && pos < tG.length) {
      s.tot++;
      if (oG[pos] === tG[pos]) {
        s.cor++;
      } else {
        const exp = tG[pos];
        if (exp && exp !== ' ') {
          s.weak = { ...s.weak, [exp]: (s.weak[exp] || 0) + 1 };
        }
      }
    }
    return s;
  }

  function computeRank(scores) {
    let stars = 0;
    let done = 0;
    for (const v of Object.values(scores || {})) {
      if (v && v.stars > 0) {
        stars += v.stars;
        done++;
      }
    }
    const rank = stars >= 90 ? 'Expert' : stars >= 60 ? 'Gold' : stars >= 30 ? 'Silver' : stars >= 10 ? 'Bronze' : 'Beginner';
    return { stars, done, total: ALL.length, rank };
  }

  // Build reverse lookup: char -> { k, sh }
  const CHAR_TO_KEY = {};
  for (const [k, v] of Object.entries(KM)) {
    if (v[0] && !CHAR_TO_KEY[v[0]]) CHAR_TO_KEY[v[0]] = { k, sh: false };
    if (v[1] && !CHAR_TO_KEY[v[1]]) CHAR_TO_KEY[v[1]] = { k, sh: true };
  }

  // Convert a single grapheme (or full text) into an array of { k, sh, emits }
  function planGrapheme(grapheme) {
    if (grapheme === '\u0B06') {
      return [
        { k: 'a', sh: true, emits: '\u0B05' },
        { k: 'a', sh: false, emits: '\u0B3E' }
      ];
    }
    const steps = [];
    const chars = [...grapheme];
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      if (ch === ZWNJ) continue;
      if (ch === H) {
        steps.push({ k: 'f', sh: false, emits: H });
        continue;
      }
      const found = CHAR_TO_KEY[ch];
      if (found) {
        steps.push({ k: found.k, sh: found.sh, emits: ch });
      }
    }
    return steps;
  }

  function plan(text) {
    const steps = [];
    for (const g of gsplit(text)) {
      steps.push(...planGrapheme(g));
    }
    return steps;
  }

  function getNextHint(targetText, out, halant) {
    const tG = gsplit(targetText);
    const oG = gsplit(out);
    if (!tG.length) return null;

    let gi = oG.length;
    let typedSoFar = '';
    if (oG.length > 0) {
      const lastIdx = oG.length - 1;
      const lastTyped = oG[lastIdx];
      const expected = tG[lastIdx];
      if (expected && lastTyped !== expected && (expected.startsWith(lastTyped) || (expected === '\u0B06' && lastTyped === '\u0B05'))) {
        gi = lastIdx;
        typedSoFar = lastTyped + (halant ? H : '');
      }
    }

    if (gi >= tG.length) return null;
    const targetG = tG[gi];
    const seq = planGrapheme(targetG);
    if (!seq.length) return null;

    // Advance through seq matching code points already in typedSoFar
    let consumed = '';
    let stepIdx = 0;
    while (stepIdx < seq.length && typedSoFar.startsWith(consumed + seq[stepIdx].emits)) {
      consumed += seq[stepIdx].emits;
      stepIdx++;
    }

    const nextStep = seq[stepIdx] || seq[0];
    return {
      graphemeIndex: gi,
      grapheme: targetG,
      seq,
      stepIdx,
      next: nextStep
    };
  }

  const SHIFT_SYM = {
    '~': '`', '!': '1', '@': '2', '#': '3', '$': '4', '%': '5',
    '^': '6', '&': '7', '*': '8', '(': '9', ')': '0', '_': '-', '+': '=',
    '{': '[', '}': ']', ':': ';', '"': "'", '<': ',', '>': '.', '?': '/'
  };

  function normalizeKeyEvent(e) {
    if (!e || !e.key) return null;
    if (e.key === 'Backspace' || e.key === 'Enter' || e.key === ' ') {
      return { k: e.key, sh: !!e.shiftKey };
    }
    if (e.key.length !== 1) return null;
    if (e.key in SHIFT_SYM) {
      return { k: SHIFT_SYM[e.key], sh: true };
    }
    if (e.key >= 'A' && e.key <= 'Z') {
      return { k: e.key.toLowerCase(), sh: true };
    }
    const lo = e.key.toLowerCase();
    if (lo in KM) {
      return { k: lo, sh: !!e.shiftKey };
    }
    return null;
  }

  function applyInputDiff(state, prevVal, curVal, targetText, allowNewline) {
    let s = state;
    if (curVal.length < prevVal.length) {
      return applyKey(s, 'Backspace', false, targetText);
    }
    const added = curVal.slice(prevVal.length);
    for (const ch of added) {
      if (ch === '\n' && allowNewline) {
        s = { ...s, out: s.out + '\n', halant: false };
      } else if (ch === '\u0964') {
        s = applyKey(s, '.', false, targetText);
      } else {
        const norm = normalizeKeyEvent({ key: ch, shiftKey: false });
        if (norm) s = applyKey(s, norm.k, norm.sh, targetText);
      }
    }
    return s;
  }

  return {
    H, ZWNJ, NUKTA,
    KM, FK, FCOL, FSVG, FNAME,
    IV, MT, CON, isCon, isMT, isIV,
    ALL, gsplit, lastCh,
    createState, applyKey, applyInputDiff, planGrapheme, plan, getNextHint, computeRank, normalizeKeyEvent
  };
}));
