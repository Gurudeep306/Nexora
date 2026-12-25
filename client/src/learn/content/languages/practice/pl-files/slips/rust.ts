import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/rust'

const slips: PackSlips = {
  'on-top': {
    below: swap(s['on-top'], ['format!("{fresh}\\n{old}")).unwrap();', 'format!("{old}{fresh}\\n")).unwrap();']),
    'old-gone': swap(s['on-top'], ['fs::read_to_string("news.txt").unwrap();', '"";']),
  },
  settings: {
    'first-one': swap(s.settings, ['            value = after;', '            value = after;\n            break;']),
    inside: swap(s.settings, ['Some(after) = line.strip_prefix(&start)', 'Some((_, after)) = line.split_once(&start)']),
    'whole-line': swap(s.settings, ['        if let Some(after) = line.strip_prefix(&start) {\n            value = after;', '        if line.starts_with(&start) {\n            value = line;']),
  },
  unpaid: {
    'turned-round': swap(s.unpaid, ['!paid.contains(name)', 'paid.contains(name)']),
    'same-line': swap(s.unpaid, ['use std::collections::HashSet;\nuse std::fs;', 'use std::fs;'], ['HashSet<&str>', 'Vec<&str>'], ['    for name in fs::read_to_string("class.txt").unwrap().lines() {\n        if !paid.contains(name) {', '    for (i, name) in fs::read_to_string("class.txt").unwrap().lines().enumerate() {\n        if paid.get(i) != Some(&name) {']),
    'part-of-name': swap(s.unpaid, ['use std::collections::HashSet;\n', ''], ['    let paid: HashSet<&str> = done.lines().collect();\n', ''], ['!paid.contains(name)', '!done.contains(name)']),
  },
  chat: {
    'last-lost': swap(s.chat, ['        if let Some((before, _)) = line.split_once(": ") {', '        if let Some((before, _)) = line.split_once(": ") {\n            if count > most {\n                most = count;\n                best = name;\n            }'], ['        count += 1;\n        if count > most {\n            most = count;\n            best = name;\n        }', '        count += 1;']),
    'last-tie': swap(s.chat, ['count >', 'count >=']),
    'no-restart': swap(s.chat, ['            name = before;\n            count = 0;', '            name = before;']),
    'any-colon': swap(s.chat, ['line.split_once(": ")', "line.split_once(':')"]),
  },
}
export default slips
