import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/rust'

const slips: PackSlips = {
  better: {
    'losses-too': swap(s.better, ['            gained += after - before;\n        }', '        }\n        gained += after - before;']),
    'same-too': swap(s.better, ['after >', 'after >=']),
  },
  bicycle: {
    'more-than': swap(s.bicycle, ['saved >=', 'saved >']),
    'last-day': swap(s.bicycle, ['(i, coins) in money.iter().enumerate()', 'coins in &money'], ['            day = Some(i + 1);\n            break;', '            day = Some(money.len());']),
    'one-day': swap(s.bicycle, ['\n    let mut saved = 0;', ''], ['        saved += coins;\n        if saved >= price {', '        if *coins >= price {']),
  },
  'short-name': {
    'every-word': swap(s['short-name'], ['        .filter_map(|word| word.chars().next())\n        .filter(|letter| letter.is_uppercase())', '        .filter_map(|word| word.chars().next())']),
    spaced: swap(s['short-name'], ['String', 'Vec<String>'], ['        .collect();\n    println!("{short}");', '        .map(|letter| letter.to_string())\n        .collect();\n        println!("{}", short.join(" "));']),
    'all-capitals': swap(s['short-name'], ['        .split(\' \')\n        .filter_map(|word| word.chars().next())', '        .chars()']),
  },
  'empty-shop': {
    'one-before': swap(s['empty-shop'], ['latest.max(end);', 'end;']),
    'as-written': swap(s['empty-shop'], ['\n    visits.sort();', '']),
    'below-zero': swap(s['empty-shop'], ['    for (begin, end) in visits {\n        if begin > latest {\n            empty += begin - latest;\n        }', '    for (begin, end) in visits.into_iter().skip(1) {\n        empty += begin - latest;']),
  },
}
export default slips
