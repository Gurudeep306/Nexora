import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/rust'

const ONCE = `        if !sold.contains_key(item) {
            names.push(item);
        }
        *sold.entry(item).or_insert(0) += money;
`
const FIRST = 'let first: BTreeSet<&str> ='
const slips: PackSlips = {
  sum: {
    'one-each': swap(s.sum, ['pieces * price', 'price']),
    pieces: swap(s.sum, ['    let mut total = 0;\n', '    let mut total = 0;\n    let mut count = 0;\n'], ['        total +=', '        count += pieces;\n        total +='], ['{n} sales', '{count} sales']),
  },
  biggest: {
    price: swap(s.biggest, ['if money > best', 'if price > best'], ['best = money', 'best = price']),
    last: swap(s.biggest, ['money > best', 'money >= best']),
  },
  items: {
    overwritten: swap(s.items, ['*sold.entry(item).or_insert(0) += money', 'sold.insert(item, money)']),
    'every-line': swap(s.items, [ONCE, '        names.push((item, money));\n'], ['use std::collections::HashMap;\n\n', ''], ['    let mut sold: HashMap<&str, i32> = HashMap::new();\n', ''], ['for name in &names', 'for (name, money) in &names'], ['{name} {}", sold[name]', '{name} {money}"']),
    alphabet: swap(s.items, ['    for name in', '    names.sort();\n    for name in']),
  },
  top: {
    smallest: swap(s.top, ['sold[b].cmp(&sold[a])', 'sold[a].cmp(&sold[b])']),
    all: swap(s.top, ['.take(3)', '']),
    turned: swap(s.top, ['sold[b].cmp(&sold[a]));\n', 'sold[a].cmp(&sold[b]));\n    names.reverse();\n']),
  },
  seats: {
    apart: swap(s.seats, ['row.contains(&wanted)', "row.matches('.').count() >= wanted.len()"]),
    'from-zero': swap(s.seats, ['println!("{}", i + 1)', 'println!("{i}")']),
  },
  both: {
    repeated: swap(s.both, [FIRST, 'let mut first: Vec<&str> ='], ['    for thing', '    first.sort();\n    for thing']),
    unsorted: swap(s.both, [FIRST, 'let first: Vec<&str> ='], ['    for thing in &first {\n        if second.contains(thing)', '    for (i, thing) in first.iter().enumerate() {\n        if !first[..i].contains(thing) && second.contains(thing)']),
  },
}
export default slips
