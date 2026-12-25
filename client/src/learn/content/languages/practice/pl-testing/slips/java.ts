import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/java'

const slips: PackSlips = {
  'catch-them': {
    'one-side': swap(s['catch-them'], ['        tests.add(new Test(11, 10));\n        tests.add(new Test(12, 20));\n        tests.add(new Test(59, 20));', '        tests.add(new Test(12, 20));']),
    'wrong-wish': swap(s['catch-them'], ['Test(12, 20));', 'Test(12, 10));']),
  },
  close: {
    exactly: swap(s.close, ['            double apart = want - got;\n            if (apart < 0) {\n                apart = -apart;\n            }\n            System.out.println(apart < 0.01 ? "ok" : "FAIL");', '            System.out.println(want == got ? "ok" : "FAIL");']),
    'too-wide': swap(s.close, ['0.01', '0.1']),
    'one-way': swap(s.close, ['            double apart = want - got;\n            if (apart < 0) {\n                apart = -apart;\n            }', '            double apart = want - got;']),
  },
  'should-fail': {
    'error-is-bad': swap(s['should-fail'], ['want.equals("error");', 'false;']),
    'none-came': swap(s['should-fail'], ['want.equals(String.valueOf(each));', 'want.equals("error") || want.equals(String.valueOf(each));']),
    'any-error': swap(s['should-fail'], ['want.equals("error");', 'true;']),
  },
  culprit: {
    'one-by-one': swap(s.culprit, ['        int from = 1;\n        int to = n;\n        while (from < to) {\n            int middle = (from + to) / 2;\n            if (works(middle)) {\n                from = middle + 1;\n            } else {\n                to = middle;\n            }\n        }\n        int culprit = from;', '        int culprit = 1;\n        while (culprit < n && works(culprit)) culprit++;']),
    'still-worked': swap(s.culprit, ['= from;', '= from - 1;']),
  },
}
export default slips
