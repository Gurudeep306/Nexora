import type { PackSlips } from '../../pack'
import right from '../solutions/rust'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'every-start': {
    'jumps-over': right['every-start'].replace('for i in 0..text.len() {\n        if text[i..].starts_with(w) {', 'for (i, m) in text.match_indices(w) {\n        if !m.is_empty() {'),
    'first-only': right['every-start'].replace('found = true;\n', 'found = true;\n            break;\n'),
  },
  'after-at': {
    'keeps-at': right['after-at'].replace('at + 1', 'at'),
    'other-side': right['after-at'].replace('s[at + 1..]', 's[..at]'),
  },
  'sum-fields': {
    'stops-at-gap': right['sum-fields'].replace('unwrap();\n        }', 'unwrap();\n        } else {\n            break;\n        }'),
    'first-field': right['sum-fields'].replace('unwrap();\n        }', 'unwrap();\n        }\n        break;'),
  },
  squeeze: {
    'once-ever': right.squeeze.replace('!out.ends_with(c)', '!out.contains(c)'),
    'starts-late': right.squeeze.replace('for c in s.chars() {\n        if !out.ends_with(c)', 'for (before, c) in s.chars().zip(s.chars().skip(1)) {\n        if before != c'),
  },
  double: {
    'text-twice': right.double.replace('Ok(n)', 'Ok(_)').replace('n * 2', 's.repeat(2)'),
    'no-minus': right.double.replace('parse::<i32>', 'parse::<u32>'),
  },
}
export default slips
