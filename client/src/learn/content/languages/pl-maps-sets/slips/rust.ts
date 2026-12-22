import type { PackSlips } from '../../pack'
import right from '../solutions/rust'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'phone-book': {
    'first-stays': right['phone-book'].replace('book.insert(name, number);', 'book.entry(name).or_insert(number);'),
    'prints-key': right['phone-book'].replace('book.get(name).unwrap_or(&"none")', 'if book.contains_key(name) { name } else { "none" }'),
  },
  'no-repeats': {
    neighbours: right['no-repeats'].replace('let mut seen = HashSet::new()', 'let mut last = ""').replace('seen.insert(x)', 'x != last').replace('println!("{x}");', 'println!("{x}");\n            last = x;'),
    sorted: right['no-repeats'].replace('for x in text.split_whitespace() {', 'let mut xs: Vec<i32> = text.split_whitespace().map(|w| w.parse().unwrap()).collect();\n    xs.sort();\n    for x in xs {'),
  },
  anagram: {
    'only-looks': right.anagram.replace('*count.entry(c).or_insert(0) -= 1', 'count.insert(c, 0)'),
    'one-way': right.anagram.replace('n == 0', 'n <= 0'),
  },
  'word-count': {
    'words-only': right['word-count'].replace('(w, n) in', '(w, _) in').replace('{w} {n}', '{w}'),
    'one-short': right['word-count'].replace('or_insert(0)', 'or_insert(-1)'),
  },
  walk: {
    'no-start': right.walk.replace('HashSet::from([(0, 0)])', 'HashSet::new()'),
    'counts-moves': right.walk.replace('seen.len()', 'text.trim().len() + 1'),
  },
}
export default slips
