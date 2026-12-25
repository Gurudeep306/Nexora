import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/go'

const slips: PackSlips = {
  'catch-them': {
    'one-side': swap(s['catch-them'], ['{11, 10}, {12, 20}, {59,', '{12,']),
    'wrong-wish': swap(s['catch-them'], ['{12, 20},', '{12, 10},']),
  },
  close: {
    exactly: swap(s.close, ['\t\tapart := want - got\n\t\tif apart < 0 {\n\t\t\tapart = -apart\n\t\t}\n\t\tif apart < 0.01 {', '\t\tif want == got {']),
    'too-wide': swap(s.close, ['0.01', '0.1']),
    'one-way': swap(s.close, ['\t\tapart := want - got\n\t\tif apart < 0 {\n\t\t\tapart = -apart\n\t\t}', '\t\tapart := want - got']),
  },
  'should-fail': {
    'error-is-bad': swap(s['should-fail'], ['want == "error"', 'false']),
    'none-came': swap(s['should-fail'], ['strconv.Itoa(each)', '"error" || want == strconv.Itoa(each)']),
    'any-error': swap(s['should-fail'], ['want == "error"', 'true']),
  },
  culprit: {
    'one-by-one': swap(s.culprit, ['\tfrom, to := 1, n\n\tfor from < to {\n\t\tmiddle := (from + to) / 2\n\t\tif works(middle) {\n\t\t\tfrom = middle + 1\n\t\t} else {\n\t\t\tto = middle\n\t\t}\n\t}\n\tculprit := from', '\tculprit := 1\n\tfor culprit < n && works(culprit) {\n\t\tculprit++\n\t}']),
    'still-worked': swap(s.culprit, [':= from', ':= from - 1']),
  },
}
export default slips
