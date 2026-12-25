import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/rust'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  starts: {
    'first-one': swap(s.starts, ['            hit = word;', '            hit = word;\n            break;']),
    anywhere: swap(s.starts, ['word.starts_with(letter)', 'word.contains(letter)']),
  },
  common: {
    'all-equal': swap(s.common, ['        if x != y {\n            break;\n        }\n        n += 1;', '        if x == y {\n            n += 1;\n        }']),
    'one-more': swap(s.common, ['&a[..n]', '&a[..a.len().min(n + 1)]']),
  },
  value: {
    'starts-with': swap(s.value, ['k == key', 'k.starts_with(key)']),
    'the-key': swap(s.value, ['Some((k, v))', 'Some((k, _))'], ['return v', 'return k']),
  },
  best: {
    'whole-line': swap(s.best, ['let (name, mark)', 'let (_, mark)'], ['Card { name, mark }', 'Card { name: line, mark }']),
    'no-mark': swap(s.best, ['let (name, mark)', 'let (name, _)'], ['    let mark = mark.parse().unwrap();\n', ''], ['Card { name, mark }', 'Card { name, mark: 0 }'], ['card.mark > best.mark', 'card.mark >= best.mark']),
  },
  grade: {
    edges: swap(s.grade, ['mark >= 80', 'mark > 80'], ['mark >= 60', 'mark > 60'], ['mark >= 40', 'mark > 40']),
    order: swap(s.grade, ['if mark >= 80 {\n        "great"', 'if mark >= 40 {\n        "pass"']),
  },
}
export default slips
