import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/rust'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'every-start': {
    'jumps-over': right['every-start'].replace('for i in 0..text.len() {\n        if text[i..].starts_with(w) {', 'for (i, m) in text.match_indices(w) {\n        if !m.is_empty() {'),
    'first-only': right['every-start'].replace('found = true;\n', 'found = true;\n            break;\n'),
    'none-each': swap(right['every-start'], ['    let mut found = false;\n', ''], ['            found = true;\n        }\n    }\n    if !found {\n        println!("none");\n    }', '        } else {\n            println!("none");\n        }\n    }']),
    'no-none': swap(right['every-start'], ['    let mut found = false;\n', ''], ['            found = true;\n', ''], ['    if !found {\n        println!("none");\n    }\n', '']),
    'from-one': swap(right['every-start'], ['println!("{i}")', 'println!("{}", i + 1)']),
  },
  'after-at': {
    'keeps-at': right['after-at'].replace('at + 1', 'at'),
    'other-side': right['after-at'].replace('s[at + 1..]', 's[..at]'),
    'at-zero': swap(right['after-at'], ['Some(at) =>', 'Some(at) if at > 0 =>'], ['None =>', '_ =>']),
    'last-at': swap(right['after-at'], ['s.find(', 's.rfind(']),
    between: swap(right['after-at'], ['Some(at)', 'Some(_)'], ['&s[at + 1..]', 's.split(\'@\').nth(1).unwrap()']),
  },
  'sum-fields': {
    'stops-at-gap': right['sum-fields'].replace('unwrap();\n        }', 'unwrap();\n        } else {\n            break;\n        }'),
    'first-field': right['sum-fields'].replace('unwrap();\n        }', 'unwrap();\n        }\n        break;'),
    'minus-lost': swap(right['sum-fields'], ['!field.is_empty()', '!field.is_empty() && !field.starts_with(\'-\')']),
    joins: swap(right['sum-fields'], ['let mut total = 0;', 'let mut total = String::new();'], ['total += field.parse::<i32>().unwrap()', 'total += field']),
  },
  squeeze: {
    'once-ever': right.squeeze.replace('!out.ends_with(c)', '!out.contains(c)'),
    'starts-late': right.squeeze.replace('for c in s.chars() {\n        if !out.ends_with(c)', 'for (before, c) in s.chars().zip(s.chars().skip(1)) {\n        if before != c'),
  },
  double: {
    'text-twice': right.double.replace('Ok(n)', 'Ok(_)').replace('n * 2', 's.repeat(2)'),
    'no-minus': right.double.replace('parse::<i32>', 'parse::<u32>'),
    'as-it-was': swap(right.double, ['n * 2', 'n']),
    'only-digits': swap(right.double, ['    match s.parse', '    let digits: String = s.chars().filter(|c| c.is_ascii_digit()).collect();\n    match digits.parse']),
    'drops-half': swap(right.double, ['parse::<i32>', 'parse::<f64>'], ['n * 2', 'n as i32 * 2']),
  },
}
export default slips
