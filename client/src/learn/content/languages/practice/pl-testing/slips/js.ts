import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/js'

const slips: PackSlips = {
  'catch-them': {
    'one-side': swap(s['catch-them'], ['[11, 10], [12, 20], [59,', '[12,']),
    'wrong-wish': swap(s['catch-them'], ['[12, 20],', '[12, 10],']),
  },
  close: {
    exactly: swap(s.close, ['  let apart = want - got;\n  if (apart < 0) {\n    apart = -apart;\n  }\n  console.log(apart < 0.01 ? "ok" : "FAIL");', '  console.log(want === got ? "ok" : "FAIL");']),
    'too-wide': swap(s.close, ['0.01', '0.1']),
    'one-way': swap(s.close, ['  let apart = want - got;\n  if (apart < 0) {\n    apart = -apart;\n  }', '  const apart = want - got;']),
  },
  'should-fail': {
    'error-is-bad': swap(s['should-fail'], ['want === "error";', 'false;']),
    'none-came': swap(s['should-fail'], ['String(each);', '"error" || want === String(each);']),
    'any-error': swap(s['should-fail'], ['want === "error";', 'true;']),
  },
  culprit: {
    'one-by-one': swap(s.culprit, ['let from = 1;\nlet to = n;\nwhile (from < to) {\n  const middle = Math.floor((from + to) / 2);\n  if (works(middle)) {\n    from = middle + 1;\n  } else {\n    to = middle;\n  }\n}\nconst culprit = from;', 'let culprit = 1;\nwhile (culprit < n && works(culprit)) culprit++;']),
    'still-worked': swap(s.culprit, ['= from;', '= from - 1;']),
  },
}
export default slips
