import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/rust'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  longest: {
    'last-wins': swap(s.longest, ['word.len() > best.len()', 'word.len() >= best.len()']),
    any: swap(s.longest, ['word.len() > best.len()', '!word.is_empty()']),
  },
  seats: {
    'other-way': swap(s.seats, ['let t = c;\n    c = b;\n    b = a;\n    a = t;', 'let t = a;\n    a = b;\n    b = c;\n    c = t;']),
    'one-pair': swap(s.seats, ['let mut b', 'let b'], ['let t = c;\n    c = b;\n    b = a;\n    a = t;', 'let t = c;\n    c = a;\n    a = t;']),
  },
  sorted: {
    'too-late': swap(s.sorted, ['let v: Vec<i32>', 'let mut v: Vec<i32>'], ['let mut sorted = v.clone();\n    sorted.sort();', 'v.sort();\n    let sorted = v.clone();']),
    'wrong-order': swap(s.sorted, ['println!("{sorted:?}");\n    println!("{v:?}");', 'println!("{v:?}");\n    println!("{sorted:?}");']),
  },
  guests: {
    repeats: swap(s.guests, ['    if !list.contains(&name) {\n        list.push(name);\n    }', '    list.push(name);']),
    'new-list': swap(s.guests, ['mut list: Vec<String>, name', 'list: Vec<String>, name'], ['    if !list.contains(&name) {\n        list.push(name);\n    }\n    list', '    if list.contains(&name) {\n        return list;\n    }\n    vec![name]']),
  },
  queue: {
    stays: swap(s.queue, ['queue.remove(i)', 'queue[i].clone()']),
    swaps: swap(s.queue, ['queue.remove(i)', 'queue.swap_remove(i)']),
  },
}
export default slips
