const assert = require('assert');
const OdiaEngine = require('../src/engine.js');

// Helper: type a string of Akruti keystrokes (where uppercase = Shift+lowercase,
// and shifted symbols map to their base key + shift=true).
const SHIFT_SYM = {
  '~': '`', '!': '1', '@': '2', '#': '3', '$': '4', '%': '5',
  '^': '6', '&': '7', '*': '8', '(': '9', ')': '0', '_': '-', '+': '=',
  '{': '[', '}': ']', ':': ';', '"': "'", '<': ',', '>': '.', '?': '/'
};

function typeAkruti(seq) {
  let s = OdiaEngine.createState();
  for (const ch of seq) {
    if (ch in SHIFT_SYM) {
      s = OdiaEngine.applyKey(s, SHIFT_SYM[ch], true);
    } else if (ch >= 'A' && ch <= 'Z') {
      s = OdiaEngine.applyKey(s, ch.toLowerCase(), true);
    } else {
      s = OdiaEngine.applyKey(s, ch, false);
    }
  }
  return s.out;
}

const CASES = [
  // Page 4-6: Vowels, signs, special consonants
  ['A', '\u0B05', 'A -> ଅ'],
  ['Aa', '\u0B06', 'Aa -> ଆ'],
  ['z', '\u0B07', 'z -> ଇ'],
  ['Z', '\u0B08', 'Z -> ଈ'],
  ['q', '\u0B09', 'q -> ଉ'],
  ['Q', '\u0B0A', 'Q -> ଊ'],
  ['<', '\u0B0B', 'Shift+, (<) -> ଋ'],
  ['w', '\u0B0F', 'w -> ଏ'],
  ['W', '\u0B10', 'W -> ଐ'],
  ['`', '\u0B13', '` -> ଓ'],
  ['~', '\u0B14', 'Shift+` (~) -> ଔ'],
  ['kx', '\u0B15\u0B02', 'kx -> କଂ'],
  ['kX', '\u0B15\u0B01', 'kX -> କଁ'],
  ['k:', '\u0B15\u0B03', 'k: -> କଃ'],
  ['*', '\u0B19', 'Shift+8 (*) -> ଙ'],
  ['_', '\u0B1E', 'Shift+- (_) -> ଞ'],
  ['#', '\u0B15\u0B4D\u0B37', 'Shift+3 (#) -> କ୍ଷ'],
  ['%', '\u0B1E\u0B4D\u0B1C', 'Shift+5 (%) -> ଞ୍ଜ'],
  ['V', '\u0B21\u0B3C', 'Shift+v (V) -> ଡ଼'],
  ['v', '\u0B71', 'v -> ୱ'],
  ['F', '\u0B2F', 'Shift+f (F) -> ଯ'],
  ['.', '\u0964', '. -> ।'],

  // Page 7, 9, 15, 33, 37, 43, 45, 51, 52, 54, 55: Matras + R (ି) + =/+ (ୃ)
  ['ka', '\u0B15\u0B3E', 'ka -> କା'],
  ['ki', '\u0B15\u0B3F', 'ki -> କି'],
  ['KR', '\u0B16\u0B3F', 'KR -> ଖି (Shift+r = ି)'],
  ['cR', '\u0B1A\u0B3F', 'cR -> ଚି (Shift+r = ି)'],
  ['TR', '\u0B25\u0B3F', 'TR -> ଥି (Shift+r = ି)'],
  ['DR', '\u0B27\u0B3F', 'DR -> ଧି (Shift+r = ି)'],
  ['k=', '\u0B15\u0B43', 'k= -> କୃ'],
  ['b+', '\u0B2C\u0B43', 'b+ -> ବୃ (Shift+= = ୃ)'],
  ['B+', '\u0B2D\u0B43', 'B+ -> ଭୃ (Shift+= = ୃ)'],
  ['l+', '\u0B32\u0B43', 'l+ -> ଲୃ (Shift+= = ୃ)'],
  ['H+', '\u0B37\u0B43', 'H+ -> ଷୃ (Shift+= = ୃ)'],
  ['s+', '\u0B38\u0B43', 's+ -> ସୃ (Shift+= = ୃ)'],

  // Page 10, 28, 42: Halant + Space
  ['kf ', '\u0B15\u0B4D', 'kf + Space -> କ୍'],

  // Page 8, 12, 14: Ng-conjuncts, Ya-phala, Ra-phala, Prefix Reph
  ['kY', '\u0B15\u0B4D\u0B5F', 'kY -> କ୍ୟ'],
  ['gYa', '\u0B17\u0B4D\u0B5F\u0B3E', 'gYa -> ଗ୍ୟା'],
  ['*fk', '\u0B19\u0B4D\u0B15', '*fk -> ଙ୍କ'],
  ['*fK', '\u0B19\u0B4D\u0B16', '*fK -> ଙ୍ଖ'],
  ['*fg', '\u0B19\u0B4D\u0B17', '*fg -> ଙ୍ଗ'],
  ['*fG', '\u0B19\u0B4D\u0B18', '*fG -> ଙ୍ଘ'],
  ['rfk', '\u0B30\u0B4D\u0B15', 'rfk -> ର୍କ'],
  ['ArfGY', '\u0B05\u0B30\u0B4D\u0B18\u0B4D\u0B5F', 'ArfGY -> ଅର୍ଘ୍ୟ'],
  ['dIrfGayu', '\u0B26\u0B40\u0B30\u0B4D\u0B18\u0B3E\u0B5F\u0B41', 'dIrfGayu -> ଦୀର୍ଘାୟୁ'],

  // Page 16, 18, 20, 22: Nya (_) conjuncts & R (ି)
  ['m_fceSfbr', '\u0B2E\u0B1E\u0B4D\u0B1A\u0B47\u0B36\u0B4D\u0B2C\u0B30', 'm_fceSfbr -> ମଞ୍ଚେଶ୍ୱର'],
  ['ka_fcn', '\u0B15\u0B3E\u0B1E\u0B4D\u0B1A\u0B28', 'ka_fcn -> କାଞ୍ଚନ'],
  ['ba_fCaniDR', '\u0B2C\u0B3E\u0B1E\u0B4D\u0B1B\u0B3E\u0B28\u0B3F\u0B27\u0B3F', 'ba_fCaniDR -> ବାଞ୍ଛାନିଧି'],
  ['bir_fCR', '\u0B2C\u0B3F\u0B30\u0B1E\u0B4D\u0B1B\u0B3F', 'bir_fCR -> ବିରଞ୍ଛି'],
  ['m_fji', '\u0B2E\u0B1E\u0B4D\u0B1C\u0B3F', 'm_fji -> ମଞ୍ଜି'],
  ['_fJR', '\u0B1E\u0B4D\u0B1D\u0B3F', '_fJR -> ଞ୍ଝି'],

  // Page 24, 26, 28: Retroflex ', ", [, {, N
  ['[kf\'r', '\u0B21\u0B15\u0B4D\u0B1F\u0B30', '[kf\'r -> ଡକ୍ଟର'],
  ['kNf"', '\u0B15\u0B23\u0B4D\u0B20', 'kNf" -> କଣ୍ଠ'],
  ['gNf"i', '\u0B17\u0B23\u0B4D\u0B20\u0B3F', 'gNf"i -> ଗଣ୍ଠି'],
  ['brf[r', '\u0B2C\u0B30\u0B4D\u0B21\u0B30', 'brf[r -> ବର୍ଡର'],
  ['KNf[a', '\u0B16\u0B23\u0B4D\u0B21\u0B3E', 'KNf[a -> ଖଣ୍ଡା'],

  // Page 30, 36, 38, 44, 46, 48, 49: Postfix Reph (& = Shift+7)
  ['b&', '\u0B30\u0B4D\u0B2C', 'b& -> ର୍ବ'],
  ['NfN&', '\u0B30\u0B4D\u0B23\u0B4D\u0B23', 'NfN& -> ର୍ଣ୍ଣ'],
  ['dfD&', '\u0B30\u0B4D\u0B26\u0B4D\u0B27', 'dfD& -> ର୍ଦ୍ଧ'],
  ['dfDfb&', '\u0B30\u0B4D\u0B26\u0B4D\u0B27\u0B4D\u0B2C', 'dfDfb& -> ର୍ଦ୍ଧ୍ୱ'],
  ['qb&r', '\u0B09\u0B30\u0B4D\u0B2C\u0B30', 'qb&r -> ଉର୍ବର'],
  ['kumfBkNfN&', '\u0B15\u0B41\u0B2E\u0B4D\u0B2D\u0B15\u0B30\u0B4D\u0B23\u0B4D\u0B23', 'kumfBkNfN& -> କୁମ୍ଭକର୍ଣ୍ଣ'],
  ['sOhadfd&Y', '\u0B38\u0B4C\u0B39\u0B3E\u0B30\u0B4D\u0B26\u0B4D\u0B26\u0B4D\u0B5F', 'sOhadfd&Y -> ସୌହାର୍ଦ୍ଦ୍ୟ'],
  ['F&', '\u0B30\u0B4D\u0B2F', 'F& -> ର୍ଯ'],
  ['F&Y', '\u0B30\u0B4D\u0B2F\u0B4D\u0B5F', 'F&Y -> ର୍ଯ୍ୟ'],

  // Page 34, 44, 57: Full words
  ['parfTsarTR', '\u0B2A\u0B3E\u0B30\u0B4D\u0B25\u0B38\u0B3E\u0B30\u0B25\u0B3F', 'parfTsarTR -> ପାର୍ଥସାରଥି'],
  ['#ubfD', '\u0B15\u0B4D\u0B37\u0B41\u0B2C\u0B4D\u0B27', '#ubfD -> କ୍ଷୁବ୍ଧ'],
  ['bfrhfm', '\u0B2C\u0B4D\u0B30\u0B39\u0B4D\u0B2E', 'bfrhfm -> ବ୍ରହ୍ମ'],
  ['jhfnmamuX', '\u0B1C\u0B39\u0B4D\u0B28\u0B2E\u0B3E\u0B2E\u0B41\u0B01', 'jhfnmamuX -> ଜହ୍ନମାମୁଁ']
];

let failed = 0;
for (const [seq, expected, label] of CASES) {
  const actual = typeAkruti(seq);
  if (actual !== expected) {
    console.log(`FAIL [${label}]: expected "${expected}" (${[...expected].map(c => c.codePointAt(0).toString(16)).join(' ')}) got "${actual}" (${[...actual].map(c => c.codePointAt(0).toString(16)).join(' ')})`);
    failed++;
  }
}

// Also test normalizeKeyEvent (shifted symbols + Caps Lock)
const NORM_CASES = [
  [{ key: 'K', shiftKey: false }, 'k', true, 'CapsLock K -> k + shift'],
  [{ key: 'k', shiftKey: false }, 'k', false, 'lowercase k -> k'],
  [{ key: '_', shiftKey: true }, '-', true, 'Shift+- (_) -> - + shift'],
  [{ key: '+', shiftKey: true }, '=', true, 'Shift+= (+) -> = + shift'],
  [{ key: ':', shiftKey: true }, ';', true, 'Shift+; (:) -> ; + shift'],
  [{ key: '*', shiftKey: true }, '8', true, 'Shift+8 (*) -> 8 + shift'],
  [{ key: '#', shiftKey: true }, '3', true, 'Shift+3 (#) -> 3 + shift'],
  [{ key: '%', shiftKey: true }, '5', true, 'Shift+5 (%) -> 5 + shift'],
  [{ key: '&', shiftKey: true }, '7', true, 'Shift+7 (&) -> 7 + shift'],
  [{ key: '{', shiftKey: true }, '[', true, 'Shift+[ ({) -> [ + shift'],
  [{ key: '"', shiftKey: true }, "'", true, 'Shift+\' (") -> \' + shift'],
  [{ key: '<', shiftKey: true }, ',', true, 'Shift+, (<) -> , + shift'],
  [{ key: '~', shiftKey: true }, '`', true, 'Shift+` (~) -> ` + shift']
];
for (const [ev, ek, esh, label] of NORM_CASES) {
  const res = OdiaEngine.normalizeKeyEvent(ev);
  if (!res || res.k !== ek || res.sh !== esh) {
    console.log(`FAIL [${label}]: expected {k:${ek},sh:${esh}} got ${JSON.stringify(res)}`);
    failed++;
  }
}

console.log(`PDF Audit: ${CASES.length + NORM_CASES.length - failed}/${CASES.length + NORM_CASES.length} passed, ${failed} failed.`);
process.exit(failed ? 1 : 0);
