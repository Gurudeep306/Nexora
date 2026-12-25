import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/rust'

const slips: PackSlips = {
  'catch-them': {
    'one-side': swap(s['catch-them'], ['(11, 10), (12, 20), (59,', '(12,']),
    'wrong-wish': swap(s['catch-them'], ['(12, 20),', '(12, 10),']),
  },
  close: {
    exactly: swap(s.close, ['        let mut apart = want - got;\n        if apart < 0.0 {\n            apart = -apart;\n        }\n        println!("{}", if apart < 0.01 { "ok" } else { "FAIL" });', '        println!("{}", if want == got { "ok" } else { "FAIL" });']),
    'too-wide': swap(s.close, ['0.01', '0.1']),
    'one-way': swap(s.close, ['        let mut apart = want - got;\n        if apart < 0.0 {\n            apart = -apart;\n        }', '        let apart = want - got;']),
  },
  'should-fail': {
    'error-is-bad': swap(s['should-fail'], ['want == "error",', 'false,']),
    'none-came': swap(s['should-fail'], ['each.to_string(),', '"error" || want == each.to_string(),']),
    'any-error': swap(s['should-fail'], ['want == "error",', 'true,']),
  },
  culprit: {
    'one-by-one': swap(s.culprit, ['    let mut from = 1;\n    let mut to = n;\n    while from < to {\n        let middle = (from + to) / 2;\n        if works(middle) {\n            from = middle + 1;\n        } else {\n            to = middle;\n        }\n    }\n    let culprit = from;', '    let mut culprit = 1;\n    while culprit < n && works(culprit) {\n        culprit += 1;\n    }']),
    'still-worked': swap(s.culprit, ['= from;', '= from - 1;']),
  },
}
export default slips
