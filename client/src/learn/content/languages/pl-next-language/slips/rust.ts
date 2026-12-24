import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/rust'

const slips: PackSlips = {
  share: {
    raw: swap(right.share, ['(numbers[2] + numbers[3]).rem_euclid(24)', 'numbers[2] + numbers[3]']),
    whole: swap(right.share, ['f64::from(a) / f64::from(b)', 'f64::from(a / b)']),
    minus: swap(right.share, ['(numbers[2] + numbers[3]).rem_euclid(24)', '(numbers[2] + numbers[3]) % 24']),
  },
  marks: {
    average: swap(right.marks, ['f64::from(ranked[1] + ranked[2]) / 2.0', 'f64::from(ranked.iter().sum::<i32>()) / 4.0']),
    shared: swap(right.marks, ['let marks: Vec', 'let mut marks: Vec'], ['    let mut ranked = marks.clone();\n    ranked.sort();', '    marks.sort();\n    let ranked = &marks;']),
    unsorted: swap(right.marks, ['    let mut ranked = marks.clone();\n    ranked.sort();', '    let ranked = marks.clone();']),
    whole: swap(right.marks, ['f64::from(ranked[1] + ranked[2]) / 2.0', 'f64::from((ranked[1] + ranked[2]) / 2)']),
  },
  words: {
    lengths: swap(right.words, ['words[0] == words[1]', 'words[0].len() == words[1].len()']),
    both: swap(right.words, ['words[0].chars()', 'words[1].chars()']),
    bytes: swap(right.words, ['words[0].chars().count()', 'words[0].len()']),
  },
  stock: {
    adds: swap(right.stock, ['stock.insert(words[1].to_string(), words[2].parse().unwrap())', '*stock.entry(words[1].to_string()).or_insert(0) += words[2].parse::<i32>().unwrap()']),
    first: swap(right.stock, ['stock.insert(words[1].to_string(), words[2].parse().unwrap())', 'stock.entry(words[1].to_string()).or_insert(words[2].parse().unwrap())']),
    zero: swap(right.stock, ['println!("none")', 'println!("0")']),
    empty: swap(right.stock, ['} else if let Some(count) = stock.get(words[1]) {', '} else if let Some(count) = stock.get(words[1]).filter(|count| **count > 0) {']),
  },
}
export default slips
