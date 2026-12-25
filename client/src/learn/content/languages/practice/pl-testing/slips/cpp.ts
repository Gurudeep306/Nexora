import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/cpp'

const slips: PackSlips = {
  'catch-them': {
    'one-side': swap(s['catch-them'], ['{11, 10}, {12, 20}, {59,', '{12,']),
    'wrong-wish': swap(s['catch-them'], ['{12, 20},', '{12, 10},']),
  },
  close: {
    exactly: swap(s.close, ['        double apart = want - got;\n        if (apart < 0) {\n            apart = -apart;\n        }\n        std::cout << (apart < 0.01 ? "ok" : "FAIL") << "\\n";', '        std::cout << (want == got ? "ok" : "FAIL") << "\\n";']),
    'too-wide': swap(s.close, ['0.01', '0.1']),
    'one-way': swap(s.close, ['        double apart = want - got;\n        if (apart < 0) {\n            apart = -apart;\n        }', '        double apart = want - got;']),
  },
  'should-fail': {
    'error-is-bad': swap(s['should-fail'], ['want == "error";', 'false;']),
    'none-came': swap(s['should-fail'], ['std::to_string(each);', '"error" || want == std::to_string(each);']),
    'any-error': swap(s['should-fail'], ['want == "error";', 'true;']),
  },
  culprit: {
    'one-by-one': swap(s.culprit, ['    int from = 1, to = n;\n    while (from < to) {\n        int middle = (from + to) / 2;\n        if (works(middle)) {\n            from = middle + 1;\n        } else {\n            to = middle;\n        }\n    }\n    int culprit = from;', '    int culprit = 1;\n    while (culprit < n && works(culprit)) culprit++;']),
    'still-worked': swap(s.culprit, ['= from;', '= from - 1;']),
  },
}
export default slips
