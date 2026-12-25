import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/rust'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const short = '    if n < 6 {\n        return Err(format!("too short: {n}"));\n    }\n'
const slips: PackSlips = {
  second: {
    equal: swap(s.second, ['    let Some(top) = v.iter().max() else {\n        return None;\n    };\n    v.iter().filter(|n| *n < top).max().copied()', '    let mut w = v.to_vec();\n    w.sort();\n    w.pop();\n    w.pop()']),
    zero: swap(s.second, ['println!("none")', 'println!("0")']),
  },
  port: {
    space: swap(s.port, ['v.trim().parse', 'v.parse']),
    any: swap(s.port, ["l.split_once('=').filter(|(k, _)| *k == key)", "l.split_once('=')"], ['println!("{port}")', 'println!("{port}");\n    let _ = key']),
  },
  totals: {
    skip: swap(s.totals, ['w.parse::<i32>()?', 'w.parse::<i32>().unwrap_or(0)']),
    partly: swap(s.totals, ['        sum += w.parse::<i32>()?;', '        match w.parse::<i32>() {\n            Ok(n) => sum += n,\n            Err(_) => break,\n        }']),
  },
  password: {
    bytes: swap(s.password, ['word.chars().count()', 'word.len()']),
    order: swap(s.password, [short, ''], ['    Ok(())\n}\n\nfn main', `${short}    Ok(())\n}\n\nfn main`]),
  },
}
export default slips
