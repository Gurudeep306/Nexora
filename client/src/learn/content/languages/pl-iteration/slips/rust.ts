import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/rust'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  groups: {
    'counts-itself': right.groups.replace('let mut sum = 0', 'let mut sum = *many'),
    'one-group': right.groups.replace('while let Some(many) = it.next()', 'if let Some(many) = it.next()'),
    'runs-on': swap(right.groups, ['    while let', '    let mut sum = 0;\n    while let'], ['        let mut sum = 0;\n', '']),
    'no-empty': swap(right.groups, ['        println!("{sum}");', '        if *many > 0 {\n            println!("{sum}");\n        }']),
  },
  winners: {
    'worst-first': right.winners.replace('b.1.cmp(&a.1)', 'a.1.cmp(&b.1)'),
    'from-zero': right.winners.replace('", i + 1)', '", i)'),
    'ties-turned': swap(right.winners, ['rows.sort_by(|a, b| b.1.cmp(&a.1));', 'rows.sort_by(|a, b| a.1.cmp(&b.1));\n    rows.reverse();']),
    'marks-alone': swap(right.winners, ['let marks: Vec', 'let mut marks: Vec'], ['    let mut rows: Vec<_> = names.iter().zip(marks).collect();\n    rows.sort_by(|a, b| b.1.cmp(&a.1));', '    marks.sort();\n    let rows: Vec<_> = names.iter().zip(marks).collect();']),
  },
  sale: {
    'old-sum': right.sale.replace('fresh.iter().sum', 'prices.iter().filter(|p| **p >= 100).sum'),
    'sale-first': right.sale.replace('.filter(|p| **p >= 100).map(|p| p - 10)', '.map(|p| p - 10).filter(|p| *p >= 100)'),
    'above-only': right.sale.replace('>= 100', '> 100'),
  },
  mirror: {
    'n-too': right.mirror.replace('(n + 1..)', '(n..)'),
    'k-tries': right.mirror.replace('.filter(|x| mirror(*x)).take(k)', '.take(k).filter(|x| mirror(*x))'),
    'one-too-many': swap(right.mirror, ['.take(k)', '.take(k + 1)']),
    'ends-only': swap(right.mirror, ['s == s.chars().rev().collect::<String>()', 's.chars().next() == s.chars().last()']),
  },
  turns: {
    'one-by-one': right.turns.replace('let (x, y) = (first.next(), second.next());', 'let x = first.next();\n        let y = if x.is_some() { None } else { second.next() };'),
    'stop-together': right.turns.replace('x.is_none() && y.is_none()', 'x.is_none() || y.is_none()'),
    'no-last-one': swap(right.turns, ['            0 => return None,\n            1 => 0,\n', '            0 | 1 => return None,\n']),
  },
}
export default slips
