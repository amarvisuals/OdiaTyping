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
  ['>', '\u0964', 'Shift+. (>) -> ।'],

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
  ['jhfnmamuX', '\u0B1C\u0B39\u0B4D\u0B28\u0B2E\u0B3E\u0B2E\u0B41\u0B01', 'jhfnmamuX -> ଜହ୍ନମାମୁଁ'],

  // All remaining practice words across PDF pages 14-57
  ['dErfGY', '\u0B26\u0B48\u0B30\u0B4D\u0B18\u0B4D\u0B5F', 'P14: dErfGY -> ଦୈର୍ଘ୍ୟ'],
  ['Sigfr', '\u0B36\u0B3F\u0B17\u0B4D\u0B30', 'P14: Sigfr -> ଶିଗ୍ର (PDF keystroke)'],
  ['SiGfr', '\u0B36\u0B3F\u0B18\u0B4D\u0B30', 'P14: SiGfr -> ଶିଘ୍ର'],
  ['bYGfr', '\u0B2C\u0B4D\u0B5F\u0B18\u0B4D\u0B30', 'P14: bYGfr -> ବ୍ୟଘ୍ର'],
  ['St=Gfn', '\u0B36\u0B24\u0B43\u0B18\u0B4D\u0B28', 'P14: St=Gfn -> ଶତୃଘ୍ନ'],
  ['dIrfG', '\u0B26\u0B40\u0B30\u0B4D\u0B18', 'P14: dIrfG -> ଦୀର୍ଘ'],
  ['dIrfGsfTayI', '\u0B26\u0B40\u0B30\u0B4D\u0B18\u0B38\u0B4D\u0B25\u0B3E\u0B5F\u0B40', 'P14: dIrfGsfTayI -> ଦୀର୍ଘସ୍ଥାୟୀ'],
  ['sxG', '\u0B38\u0B02\u0B18', 'P14: sxG -> ସଂଘ'],
  ['sxGmitfra', '\u0B38\u0B02\u0B18\u0B2E\u0B3F\u0B24\u0B4D\u0B30\u0B3E', 'P14: sxGmitfra -> ସଂଘମିତ୍ରା'],
  ['qcfc', '\u0B09\u0B1A\u0B4D\u0B1A', 'P16: qcfc -> ଉଚ୍ଚ'],
  ['niSfcy', '\u0B28\u0B3F\u0B36\u0B4D\u0B1A\u0B5F', 'P16: niSfcy -> ନିଶ୍ଚୟ'],
  ['Arfcfcna', '\u0B05\u0B30\u0B4D\u0B1A\u0B4D\u0B1A\u0B28\u0B3E', 'P16: Arfcfcna -> ଅର୍ଚ୍ଚନା'],
  ['pUjarfcfcna', '\u0B2A\u0B42\u0B1C\u0B3E\u0B30\u0B4D\u0B1A\u0B4D\u0B1A\u0B28\u0B3E', 'P16: pUjarfcfcna -> ପୂଜାର୍ଚ୍ଚନା'],
  ['G_fcj*fgl', '\u0B18\u0B1E\u0B4D\u0B1A\u0B1C\u0B19\u0B4D\u0B17\u0B32', 'P16: G_fcj*fgl -> ଘଞ୍ଚଜଙ୍ଗଲ'],
  ['p_fcayt', '\u0B2A\u0B1E\u0B4D\u0B1A\u0B3E\u0B5F\u0B24', 'P16: p_fcayt -> ପଞ୍ଚାୟତ'],
  ['brfcfCa', '\u0B2C\u0B30\u0B4D\u0B1A\u0B4D\u0B1B\u0B3E', 'P18: brfcfCa -> ବର୍ଚ୍ଛା'],
  ['murfcfCa', '\u0B2E\u0B41\u0B30\u0B4D\u0B1A\u0B4D\u0B1B\u0B3E', 'P18: murfcfCa -> ମୁର୍ଚ୍ଛା'],
  ['qcfCfbas', '\u0B09\u0B1A\u0B4D\u0B1B\u0B4D\u0B2C\u0B3E\u0B38', 'P18: qcfCfbas -> ଉଚ୍ଛ୍ୱାସ'],
  ['murfcfCna', '\u0B2E\u0B41\u0B30\u0B4D\u0B1A\u0B4D\u0B1B\u0B28\u0B3E', 'P18: murfcfCna -> ମୁର୍ଚ୍ଛନା'],
  ['crfcfc', '\u0B1A\u0B30\u0B4D\u0B1A\u0B4D\u0B1A', 'P18: crfcfc -> ଚର୍ଚ୍ଚ'],
  ['crfcfca', '\u0B1A\u0B30\u0B4D\u0B1A\u0B4D\u0B1A\u0B3E', 'P18: crfcfca -> ଚର୍ଚ୍ଚା'],
  ['Krfcfc', '\u0B16\u0B30\u0B4D\u0B1A\u0B4D\u0B1A', 'P18: Krfcfc -> ଖର୍ଚ୍ଚ'],
  ['AtrfcfCa', '\u0B05\u0B24\u0B30\u0B4D\u0B1A\u0B4D\u0B1B\u0B3E', 'P18: AtrfcfCa -> ଅତର୍ଚ୍ଛା'],
  ['qjfjfbL', '\u0B09\u0B1C\u0B4D\u0B1C\u0B4D\u0B2C\u0B33', 'P20: qjfjfbL -> ଉଜ୍ଜ୍ୱଳ'],
  ['qjfjyinI', '\u0B09\u0B1C\u0B4D\u0B1C\u0B5F\u0B3F\u0B28\u0B40', 'P20: qjfjyinI -> ଉଜ୍ଜୟିନୀ'],
  ['K_fja', '\u0B16\u0B1E\u0B4D\u0B1C\u0B3E', 'P20: K_fja -> ଖଞ୍ଜା'],
  ['m_fju', '\u0B2E\u0B1E\u0B4D\u0B1C\u0B41', 'P20: m_fju -> ମଞ୍ଜୁ'],
  ['m_fjuSfrI', '\u0B2E\u0B1E\u0B4D\u0B1C\u0B41\u0B36\u0B4D\u0B30\u0B40', 'P20: m_fjuSfrI -> ମଞ୍ଜୁଶ୍ରୀ'],
  ['A_fjna', '\u0B05\u0B1E\u0B4D\u0B1C\u0B28\u0B3E', 'P20: A_fjna -> ଅଞ୍ଜନା'],
  ['nir_fjn', '\u0B28\u0B3F\u0B30\u0B1E\u0B4D\u0B1C\u0B28', 'P20: nir_fjn -> ନିରଞ୍ଜନ'],
  ['B_fjn', '\u0B2D\u0B1E\u0B4D\u0B1C\u0B28', 'P20: B_fjn -> ଭଞ୍ଜନ'],
  ['kNf\'a', '\u0B15\u0B23\u0B4D\u0B1F\u0B3E', 'P24: kNf\'a -> କଣ୍ଟା'],
  ['\'frakf\'r', '\u0B1F\u0B4D\u0B30\u0B3E\u0B15\u0B4D\u0B1F\u0B30', 'P24: \'frakf\'r -> ଟ୍ରାକ୍ଟର'],
  ['kNf\'fri', '\u0B15\u0B23\u0B4D\u0B1F\u0B4D\u0B30\u0B3F', 'P24: kNf\'fri -> କଣ୍ଟ୍ରି'],
  ['hiHf\'fri', '\u0B39\u0B3F\u0B37\u0B4D\u0B1F\u0B4D\u0B30\u0B3F', 'P24: hiHf\'fri -> ହିଷ୍ଟ୍ରି'],
  ['h=Hf\'p=Hf"', '\u0B39\u0B43\u0B37\u0B4D\u0B1F\u0B2A\u0B43\u0B37\u0B4D\u0B20', 'P24: h=Hf\'p=Hf" -> ହୃଷ୍ଟପୃଷ୍ଠ'],
  ['pOHf\'ik', '\u0B2A\u0B4C\u0B37\u0B4D\u0B1F\u0B3F\u0B15', 'P24: pOHf\'ik -> ପୌଷ୍ଟିକ'],
  ['bESiHf\'Y', '\u0B2C\u0B48\u0B36\u0B3F\u0B37\u0B4D\u0B1F\u0B4D\u0B5F', 'P24: bESiHf\'Y -> ବୈଶିଷ୍ଟ୍ୟ'],
  ['AaHf\'frolji', '\u0B06\u0B37\u0B4D\u0B1F\u0B4D\u0B30\u0B4B\u0B32\u0B1C\u0B3F', 'P24: AaHf\'frolji -> ଆଷ୍ଟ୍ରୋଲଜି'],
  ['HHf"', '\u0B37\u0B37\u0B4D\u0B20', 'P26: HHf" -> ଷଷ୍ଠ'],
  ['kuHf"', '\u0B15\u0B41\u0B37\u0B4D\u0B20', 'P26: kuHf" -> କୁଷ୍ଠ'],
  ['koHf"ka"inY', '\u0B15\u0B4B\u0B37\u0B4D\u0B20\u0B15\u0B3E\u0B20\u0B3F\u0B28\u0B4D\u0B5F', 'P26: koHf"ka"inY -> କୋଷ୍ଠକାଠିନ୍ୟ'],
  ['AaNf"ugNf"i', '\u0B06\u0B23\u0B4D\u0B20\u0B41\u0B17\u0B23\u0B4D\u0B20\u0B3F', 'P26: AaNf"ugNf"i -> ଆଣ୍ଠୁଗଣ୍ଠି'],
  ['[fragn', '\u0B21\u0B4D\u0B30\u0B3E\u0B17\u0B28', 'P28: [fragn -> ଡ୍ରାଗନ'],
  ['kuNf[', '\u0B15\u0B41\u0B23\u0B4D\u0B21', 'P28: kuNf[ -> କୁଣ୍ଡ'],
  ['hNf[fre[', '\u0B39\u0B23\u0B4D\u0B21\u0B4D\u0B30\u0B47\u0B21', 'P28: hNf[fre[ -> ହଣ୍ଡ୍ରେଡ'],
  ['q[fs', '\u0B09\u0B21\u0B4D\u0B38', 'P28: q[fs -> ଉଡ୍ସ'],
  ['saTI', '\u0B38\u0B3E\u0B25\u0B40', 'P34: saTI -> ସାଥୀ'],
  ['saTR', '\u0B38\u0B3E\u0B25\u0B3F', 'P34: saTR -> ସାଥି'],
  ['kanfT', '\u0B15\u0B3E\u0B28\u0B4D\u0B25', 'P34: kanfT -> କାନ୍ଥ'],
  ['snfT', '\u0B38\u0B28\u0B4D\u0B25', 'P34: snfT -> ସନ୍ଥ'],
  ['pnfTa', '\u0B2A\u0B28\u0B4D\u0B25\u0B3E', 'P34: pnfTa -> ପନ୍ଥା'],
  ['susfT', '\u0B38\u0B41\u0B38\u0B4D\u0B25', 'P34: susfT -> ସୁସ୍ଥ'],
  ['AsusfT', '\u0B05\u0B38\u0B41\u0B38\u0B4D\u0B25', 'P34: AsusfT -> ଅସୁସ୍ଥ'],
  ['sfbasfTY', '\u0B38\u0B4D\u0B2C\u0B3E\u0B38\u0B4D\u0B25\u0B4D\u0B5F', 'P34: sfbasfTY -> ସ୍ୱାସ୍ଥ୍ୟ'],
  ['sfbasfTYbsfTa', '\u0B38\u0B4D\u0B2C\u0B3E\u0B38\u0B4D\u0B25\u0B4D\u0B5F\u0B2C\u0B38\u0B4D\u0B25\u0B3E', 'P34: sfbasfTYbsfTa -> ସ୍ୱାସ୍ଥ୍ୟବସ୍ଥା'],
  ['ArfT', '\u0B05\u0B30\u0B4D\u0B25', 'P34: ArfT -> ଅର୍ଥ'],
  ['AnrfT', '\u0B05\u0B28\u0B30\u0B4D\u0B25', 'P34: AnrfT -> ଅନର୍ଥ'],
  ['padfrI', '\u0B2A\u0B3E\u0B26\u0B4D\u0B30\u0B40', 'P36: padfrI -> ପାଦ୍ରୀ'],
  ['dfbnfdfb', '\u0B26\u0B4D\u0B2C\u0B28\u0B4D\u0B26\u0B4D\u0B2C', 'P36: dfbnfdfb -> ଦ୍ୱନ୍ଦ୍ୱ'],
  ['ArfdfDLi', '\u0B05\u0B30\u0B4D\u0B26\u0B4D\u0B27\u0B33\u0B3F', 'P36: ArfdfDLi -> ଅର୍ଦ୍ଧଳି'],
  ['pdfm', '\u0B2A\u0B26\u0B4D\u0B2E', 'P36: pdfm -> ପଦ୍ମ'],
  ['nnfd', '\u0B28\u0B28\u0B4D\u0B26', 'P36: nnfd -> ନନ୍ଦ'],
  ['cnfdfr', '\u0B1A\u0B28\u0B4D\u0B26\u0B4D\u0B30', 'P36: cnfdfr -> ଚନ୍ଦ୍ର'],
  ['Sbfd', '\u0B36\u0B2C\u0B4D\u0B26', 'P36: Sbfd -> ଶବ୍ଦ'],
  ['AaninfdY', '\u0B06\u0B28\u0B3F\u0B28\u0B4D\u0B26\u0B4D\u0B5F', 'P36: AaninfdY -> ଆନିନ୍ଦ୍ୟ'],
  ['sanfdfrta', '\u0B38\u0B3E\u0B28\u0B4D\u0B26\u0B4D\u0B30\u0B24\u0B3E', 'P36: sanfdfrta -> ସାନ୍ଦ୍ରତା'],
  ['Anfn', '\u0B05\u0B28\u0B4D\u0B28', 'P39: Anfn -> ଅନ୍ନ'],
  ['tnft', '\u0B24\u0B28\u0B4D\u0B24', 'P39: tnft -> ତନ୍ତ'],
  ['tnftfr', '\u0B24\u0B28\u0B4D\u0B24\u0B4D\u0B30', 'P39: tnftfr -> ତନ୍ତ୍ର'],
  ['Agfni', '\u0B05\u0B17\u0B4D\u0B28\u0B3F', 'P39: Agfni -> ଅଗ୍ନି'],
  ['biGfn', '\u0B2C\u0B3F\u0B18\u0B4D\u0B28', 'P39: biGfn -> ବିଘ୍ନ'],
  ['rtfn', '\u0B30\u0B24\u0B4D\u0B28', 'P39: rtfn -> ରତ୍ନ'],
  ['sfbpfn', '\u0B38\u0B4D\u0B2C\u0B2A\u0B4D\u0B28', 'P39: sfbpfn -> ସ୍ୱପ୍ନ'],
  ['sfbpfniL', '\u0B38\u0B4D\u0B2C\u0B2A\u0B4D\u0B28\u0B3F\u0B33', 'P39: sfbpfniL -> ସ୍ୱପ୍ନିଳ'],
  ['jnfme_fjy', '\u0B1C\u0B28\u0B4D\u0B2E\u0B47\u0B1E\u0B4D\u0B1C\u0B5F', 'P39: jnfme_fjy -> ଜନ୍ମେଞ୍ଜୟ'],
  ['Dn_fjy', '\u0B27\u0B28\u0B1E\u0B4D\u0B1C\u0B5F', 'P39: Dn_fjy -> ଧନଞ୍ଜୟ'],
  ['basfna', '\u0B2C\u0B3E\u0B38\u0B4D\u0B28\u0B3E', 'P39: basfna -> ବାସ୍ନା'],
  ['bhfni', '\u0B2C\u0B39\u0B4D\u0B28\u0B3F', 'P39: bhfni -> ବହ୍ନି'],
  ['jhfni', '\u0B1C\u0B39\u0B4D\u0B28\u0B3F', 'P39: jhfni -> ଜହ୍ନି'],
  ['kahfnucrN', '\u0B15\u0B3E\u0B39\u0B4D\u0B28\u0B41\u0B1A\u0B30\u0B23', 'P39: kahfnucrN -> କାହ୍ନୁଚରଣ'],
  ['\'PfrNf\'', '\u0B1F\u0B2B\u0B4D\u0B30\u0B23\u0B4D\u0B1F', 'P42: \'PfrNf\' -> ଟଫ୍ରଣ୍ଟ'],
  ['Pflor', '\u0B2B\u0B4D\u0B32\u0B4B\u0B30', 'P42: Pflor -> ଫ୍ଲୋର'],
  ['marfPt', '\u0B2E\u0B3E\u0B30\u0B4D\u0B2B\u0B24', 'P42: marfPt -> ମାର୍ଫତ'],
  ['bamfP', '\u0B2C\u0B3E\u0B2E\u0B4D\u0B2B', 'P42: bamfP -> ବାମ୍ଫ'],
  ['niHfPL', '\u0B28\u0B3F\u0B37\u0B4D\u0B2B\u0B33', 'P42: niHfPL -> ନିଷ୍ଫଳ'],
  ['biHfPorN', '\u0B2C\u0B3F\u0B37\u0B4D\u0B2B\u0B4B\u0B30\u0B23', 'P42: biHfPorN -> ବିସ୍ଫୋରଣ'],
  ['kbfja', '\u0B15\u0B2C\u0B4D\u0B1C\u0B3E', 'P44: kbfja -> କବ୍ଜା'],
  ['SbfdarfT', '\u0B36\u0B2C\u0B4D\u0B26\u0B3E\u0B30\u0B4D\u0B25', 'P44: SbfdarfT -> ଶବ୍ଦାର୍ଥ'],
  ['b=ht', '\u0B2C\u0B43\u0B39\u0B24', 'P44: b=ht -> ବୃହତ'],
  ['Amfbr', '\u0B05\u0B2E\u0B4D\u0B2C\u0B30', 'P44: Amfbr -> ଅମ୍ବର'],
  ['SuBfr', '\u0B36\u0B41\u0B2D\u0B4D\u0B30', 'P46: SuBfr -> ଶୁଭ୍ର'],
  ['SuBfraxSu', '\u0B36\u0B41\u0B2D\u0B4D\u0B30\u0B3E\u0B02\u0B36\u0B41', 'P46: SuBfraxSu -> ଶୁଭ୍ରାଂଶୁ'],
  ['ApBfrxS', '\u0B05\u0B2A\u0B2D\u0B4D\u0B30\u0B02\u0B36', 'P46: ApBfrxS -> ଅପଭ୍ରଂଶ'],
  ['grfB', '\u0B17\u0B30\u0B4D\u0B2D', 'P46: grfB -> ଗର୍ଭ'],
  ['grfBiNI gaZ', '\u0B17\u0B30\u0B4D\u0B2D\u0B3F\u0B23\u0B40 \u0B17\u0B3E\u0B08', 'P46: grfBiNI gaZ -> ଗର୍ଭିଣୀ ଗାଈ'],
  ['dmfB', '\u0B26\u0B2E\u0B4D\u0B2D', 'P46: dmfB -> ଦମ୍ଭ'],
  ['damfBik', '\u0B26\u0B3E\u0B2E\u0B4D\u0B2D\u0B3F\u0B15', 'P46: damfBik -> ଦାମ୍ଭିକ'],
  ['qdfB\'', '\u0B09\u0B26\u0B4D\u0B2D\u0B1F', 'P46: qdfB\' -> ଉଦ୍ଭଟ'],
  ['AdfBut', '\u0B05\u0B26\u0B4D\u0B2D\u0B41\u0B24', 'P46: AdfBut -> ଅଦ୍ଭୁତ'],
  ['Bfrat=tfb', '\u0B2D\u0B4D\u0B30\u0B3E\u0B24\u0B43\u0B24\u0B4D\u0B2C', 'P46: Bfrat=tfb -> ଭ୍ରାତୃତ୍ୱ'],
  ['smfmt', '\u0B38\u0B2E\u0B4D\u0B2E\u0B24', 'P48: smfmt -> ସମ୍ମତ'],
  ['mrfm', '\u0B2E\u0B30\u0B4D\u0B2E', 'P48: mrfm -> ମର୍ମ'],
  ['wkagfr', '\u0B0F\u0B15\u0B3E\u0B17\u0B4D\u0B30', 'P48: wkagfr -> ଏକାଗ୍ର'],
  ['wkamfr', '\u0B0F\u0B15\u0B3E\u0B2E\u0B4D\u0B30', 'P48: wkamfr -> ଏକାମ୍ର'],
  ['AmfL', '\u0B05\u0B2E\u0B4D\u0B33', 'P48: AmfL -> ଅମ୍ଳ'],
  ['cmfpa', '\u0B1A\u0B2E\u0B4D\u0B2A\u0B3E', 'P48: cmfpa -> ଚମ୍ପା'],
  ['bamfPi', '\u0B2C\u0B3E\u0B2E\u0B4D\u0B2B\u0B3F', 'P48: bamfPi -> ବାମ୍ଫି'],
  ['kumfB', '\u0B15\u0B41\u0B2E\u0B4D\u0B2D', 'P48: kumfB -> କୁମ୍ଭ'],
  ['rukfmNI', '\u0B30\u0B41\u0B15\u0B4D\u0B2E\u0B23\u0B40', 'P48: rukfmNI -> ରୁକ୍ମଣୀ'],
  ['Bsfm', '\u0B2D\u0B38\u0B4D\u0B2E', 'P48: Bsfm -> ଭସ୍ମ'],
  ['jnfm', '\u0B1C\u0B28\u0B4D\u0B2E', 'P48: jnfm -> ଜନ୍ମ'],
  ['nirfmalY', '\u0B28\u0B3F\u0B30\u0B4D\u0B2E\u0B3E\u0B32\u0B4D\u0B5F', 'P48: nirfmalY -> ନିର୍ମାଲ୍ୟ'],
  ['smfman', '\u0B38\u0B2E\u0B4D\u0B2E\u0B3E\u0B28', 'P48: smfman -> ସମ୍ମାନ'],
  ['AmfLjan', '\u0B05\u0B2E\u0B4D\u0B33\u0B1C\u0B3E\u0B28', 'P48: AmfLjan -> ଅମ୍ଳଜାନ'],
  ['prmfpra', '\u0B2A\u0B30\u0B2E\u0B4D\u0B2A\u0B30\u0B3E', 'P48: prmfpra -> ପରମ୍ପରା'],
  ['mfLecfC', '\u0B2E\u0B4D\u0B33\u0B47\u0B1A\u0B4D\u0B1B', 'P48: mfLecfC -> ମ୍ଳେଚ୍ଛ'],
  ['punSfc', '\u0B2A\u0B41\u0B28\u0B36\u0B4D\u0B1A', 'P53: punSfc -> ପୁନଶ୍ଚ'],
  ['miSfr', '\u0B2E\u0B3F\u0B36\u0B4D\u0B30', 'P53: miSfr -> ମିଶ୍ର'],
  ['pramrfS', '\u0B2A\u0B30\u0B3E\u0B2E\u0B30\u0B4D\u0B36', 'P53: pramrfS -> ପରାମର୍ଶ'],
  ['ASfLIL', '\u0B05\u0B36\u0B4D\u0B33\u0B40\u0B33', 'P53: ASfLIL -> ଅଶ୍ଳୀଳ'],
  ['ASfb', '\u0B05\u0B36\u0B4D\u0B2C', 'P53: ASfb -> ଅଶ୍ୱ'],
  ['biSfb', '\u0B2C\u0B3F\u0B36\u0B4D\u0B2C', 'P53: biSfb -> ବିଶ୍ୱ'],
  ['parfSfb', '\u0B2A\u0B3E\u0B30\u0B4D\u0B36\u0B4D\u0B2C', 'P53: parfSfb -> ପାର୍ଶ୍ୱ'],
  ['parfSfbbrftftI', '\u0B2A\u0B3E\u0B30\u0B4D\u0B36\u0B4D\u0B2C\u0B2C\u0B30\u0B4D\u0B24\u0B4D\u0B24\u0B40', 'P53: parfSfbbrftftI -> ପାର୍ଶ୍ୱବର୍ତ୍ତୀ'],
  ['AaSfbin', '\u0B06\u0B36\u0B4D\u0B2C\u0B3F\u0B28', 'P53: AaSfbin -> ଆଶ୍ୱିନ'],
  ['AaxSik', '\u0B06\u0B02\u0B36\u0B3F\u0B15', 'P53: AaxSik -> ଆଂଶିକ'],
  ['bxSDr', '\u0B2C\u0B02\u0B36\u0B27\u0B30', 'P53: bxSDr -> ବଂଶଧର'],
  ['sfknfD', '\u0B38\u0B4D\u0B15\u0B28\u0B4D\u0B27', 'P56: sfknfD -> ସ୍କନ୍ଧ'],
  ['BusfKLn', '\u0B2D\u0B41\u0B38\u0B4D\u0B16\u0B33\u0B28', 'P56: BusfKLn -> ଭୂସ୍ଖଳନ'],
  ['msftk', '\u0B2E\u0B38\u0B4D\u0B24\u0B15', 'P56: msftk -> ମସ୍ତକ'],
  ['sfTgit', '\u0B38\u0B4D\u0B25\u0B17\u0B3F\u0B24', 'P56: sfTgit -> ସ୍ଥଗିତ'],
  ['sfpnfdn', '\u0B38\u0B4D\u0B2A\u0B28\u0B4D\u0B26\u0B28', 'P56: sfpnfdn -> ସ୍ପନ୍ଦନ'],
  ['AasfPaLn', '\u0B06\u0B38\u0B4D\u0B2B\u0B3E\u0B33\u0B28', 'P56: AasfPaLn -> ଆସ୍ଫାଳନ'],
  ['sfmrN', '\u0B38\u0B4D\u0B2E\u0B30\u0B23', 'P56: sfmrN -> ସ୍ମରଣ'],
  ['qtfsrfg', '\u0B09\u0B24\u0B4D\u0B38\u0B30\u0B4D\u0B17', 'P56: qtfsrfg -> ଉତ୍ସର୍ଗ'],
  ['hxs', '\u0B39\u0B02\u0B38', 'P57: hxs -> ହଂସ'],
  ['muhX', '\u0B2E\u0B41\u0B39\u0B01', 'P57: muhX -> ମୁହଁ'],
  ['hfrd', '\u0B39\u0B4D\u0B30\u0B26', 'P57: hfrd -> ହ୍ରଦ'],
  ['h=dy', '\u0B39\u0B43\u0B26\u0B5F', 'P57: h=dy -> ହୃଦୟ'],
  ['h=dannfd', '\u0B39\u0B43\u0B26\u0B3E\u0B28\u0B28\u0B4D\u0B26', 'P57: h=dannfd -> ହୃଦାନନ୍ଦ'],
  ['jhfn', '\u0B1C\u0B39\u0B4D\u0B28', 'P57: jhfn -> ଜହ୍ନ'],
  ['Aahflad', '\u0B06\u0B39\u0B4D\u0B32\u0B3E\u0B26', 'P57: Aahflad -> ଆହ୍ଲାଦ'],
  ['Aahflabad', '\u0B06\u0B39\u0B4D\u0B32\u0B3E\u0B2C\u0B3E\u0B26', 'P57: Aahflabad -> ଆହ୍ଲାବାଦ'],
  ['Aph=t', '\u0B05\u0B2A\u0B39\u0B43\u0B24', 'P57: Aph=t -> ଅପହୃତ'],
  ['prxbfrhfm', '\u0B2A\u0B30\u0B02\u0B2C\u0B4D\u0B30\u0B39\u0B4D\u0B2E', 'P57: prxbfrhfm -> ପରଂବ୍ରହ୍ମ'],
  ['khfnez', '\u0B15\u0B39\u0B4D\u0B28\u0B47\u0B07', 'P57: khfnez -> କହ୍ନେଇ']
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
