import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/rust'

const slips: PackSlips = {
  joined: {
    over: swap(s.joined, ['    let mut fresh = Vec::new();\n    for &x in a {\n        fresh.push(x);\n    }\n    for &x in b {\n        fresh.push(x);', '    let mut fresh = vec![0; a.len() + b.len()];\n    for i in 0..a.len() {\n        fresh[i] = a[i];\n    }\n    for i in 0..b.len() {\n        fresh[i] = b[i];']),
    turned: swap(s.joined, ['fn joined(a: &[i32], b: &[i32]) -> Vec<i32> {', 'fn joined(a: &[i32], b: &[i32]) -> Vec<i32> {\n    let (a, b) = (b, a);']),
  },
  photos: {
    morning: swap(s.photos, ['        boxes[number - 1] += 1;\n        photos.push(boxes.clone());', '        photos.push(boxes.clone());\n        boxes[number - 1] += 1;']),
    'today-only': swap(s.photos, ['        let number: usize = word.parse().unwrap();', '        let number: usize = word.parse().unwrap();\n        boxes = vec![0, 0, 0];']),
  },
  highest: {
    'second-time': swap(s.highest, ['stack.len() >', 'stack.len() >=']),
    'never-returns': swap(s.highest, ['        if word == "-" {\n            stack.pop();\n        } else {', '        if word != "-" {']),
  },
  named: {
    names: swap(s.named, ['std::collections::{HashMap, HashSet};', 'std::collections::HashMap;'], ['    let mut alive: HashSet<i32> = holds.values().copied().collect();\n    alive.remove(&0);', '    let alive: Vec<i32> = holds.values().copied().filter(|&block| block != 0).collect();']),
    'every-new': swap(s.named, ['std::collections::{HashMap, HashSet};', 'std::collections::HashMap;'], ['    let mut alive: HashSet<i32> = holds.values().copied().collect();\n    alive.remove(&0);', '    let alive: Vec<i32> = (0..made).collect();']),
  },
}
export default slips
