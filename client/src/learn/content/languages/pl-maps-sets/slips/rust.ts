import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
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
    'only-single': swap(right['no-repeats'], ['use std::collections::HashSet;\n', ''], ['    let mut seen = HashSet::new();\n    for x in text.split_whitespace() {\n        if seen.insert(x) {      // true if it was new', '    let xs: Vec<&str> = text.split_whitespace().collect();\n    for x in &xs {\n        if xs.iter().filter(|y| *y == x).count() == 1 {']),
    'only-repeats': swap(right['no-repeats'], ['if seen.insert(x) {      // true if it was new', 'if !seen.insert(x) {']),
  },
  anagram: {
    'only-looks': right.anagram.replace('*count.entry(c).or_insert(0) -= 1', 'count.insert(c, 0)'),
    'one-way': right.anagram.replace('n == 0', 'n <= 0'),
    'letters-and-length': swap(right.anagram, ['use std::collections::HashMap;\n', 'use std::collections::HashSet;\n'], ['    let mut count = HashMap::new();\n    for c in words[0].chars() {\n        *count.entry(c).or_insert(0) += 1;\n    }\n    for c in words[1].chars() {\n        *count.entry(c).or_insert(0) -= 1;\n    }\n    let same = count.values().all(|&n| n == 0);', '    let letters: Vec<HashSet<char>> = words.iter().map(|w| w.chars().collect()).collect();\n    let same = words[0].len() == words[1].len() && letters[0] == letters[1];']),
  },
  'word-count': {
    'words-only': right['word-count'].replace('(w, n) in', '(w, _) in').replace('{w} {n}', '{w}'),
    'one-short': right['word-count'].replace('or_insert(0)', 'or_insert(-1)'),
  },
  walk: {
    'no-start': right.walk.replace('HashSet::from([(0, 0)])', 'HashSet::new()'),
    'counts-moves': right.walk.replace('seen.len()', 'text.trim().len() + 1'),
    'moves-only': swap(right.walk, ['seen.len()', 'text.trim().len()']),
    'sum-as-key': swap(right.walk, ['HashSet::from([(0, 0)])', 'HashSet::from([0])'], ['seen.insert((x, y))', 'seen.insert(x + y)']),
    glued: swap(right.walk, ['HashSet::from([(0, 0)])', 'HashSet::from(["00".to_string()])'], ['seen.insert((x, y))', 'seen.insert(format!("{x}{y}"))']),
  },
}
export default slips
