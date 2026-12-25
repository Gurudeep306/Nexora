import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/c'

const slips: PackSlips = {
  'catch-them': {
    'one-side': swap(s['catch-them'], ['{11, 10}, {12, 20}, {59,', '{12,']),
    'wrong-wish': swap(s['catch-them'], ['{12, 20},', '{12, 10},']),
  },
  close: {
    exactly: swap(s.close, ['        double apart = want - got;\n        if (apart < 0) {\n            apart = -apart;\n        }\n        printf("%s\\n", apart < 0.01 ? "ok" : "FAIL");', '        printf("%s\\n", want == got ? "ok" : "FAIL");']),
    'too-wide': swap(s.close, ['0.01', '0.1']),
    'one-way': swap(s.close, ['        double apart = want - got;\n        if (apart < 0) {\n            apart = -apart;\n        }', '        double apart = want - got;']),
  },
  'should-fail': {
    'error-is-bad': swap(s['should-fail'], ['strcmp(want, "error") == 0;', 'false;']),
    'none-came': swap(s['should-fail'], ['!= 0 &&', '== 0 ||']),
    'any-error': swap(s['should-fail'], ['strcmp(want, "error") == 0;', 'true;']),
  },
  culprit: {
    'one-by-one': swap(s.culprit, ['    int from = 1, to = n;\n    while (from < to) {\n        int middle = (from + to) / 2;\n        if (works(middle)) {\n            from = middle + 1;\n        } else {\n            to = middle;\n        }\n    }\n    int culprit = from;', '    int culprit = 1;\n    while (culprit < n && works(culprit)) culprit++;']),
    'still-worked': swap(s.culprit, ['= from;', '= from - 1;']),
  },
}
export default slips
