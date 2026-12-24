import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/rust'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  book: {
    kept: swap(s.book, ['match book.insert(w[1], w[2]) {\n                Some(old) => println!("was {old}"),\n                None => println!("new"),', 'match book.get(w[1]) {\n                Some(old) => println!("was {old}"),\n                None => {\n                    println!("new");\n                    book.insert(w[1], w[2]);\n                }']),
    same: swap(s.book, ['Some(old) => println!("was {old}")', 'Some(_) => println!("was {}", w[2])']),
  },
  top: {
    late: swap(s.top, ['w < best', 'w > best']),
    'from-one': swap(s.top, ['or_insert(0)', 'or_insert(1)']),
  },
  anagrams: {
    length: swap(s.anagrams, ['let mut key: Vec<char> = w.chars().collect()', "let mut key: Vec<char> = w.chars().map(|_| 'x').collect()"]),
    itself: swap(s.anagrams, ['let mut key', 'let key'], ['        key.sort();\n', '']),
  },
  buses: {
    later: swap(s.buses, ['range(q..)', 'range(q + 1..)']),
    before: swap(s.buses, ['range(q..).next()', 'range(..=q).next_back()']),
  },
}
export default slips
