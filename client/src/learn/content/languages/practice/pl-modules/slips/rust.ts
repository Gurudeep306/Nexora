import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/rust'

const slips: PackSlips = {
  lock: {
    'never-locks': swap(s.lock, ['*tries == 3', '*tries == -1']),
    'no-restart': swap(s.lock, ['        if number == CODE {\n            *tries = 0;', '        if number == CODE {']),
    'too-soon': swap(s.lock, ['"wrong"', 'if *tries == 3 { "locked" } else { "wrong" }']),
  },
  clash: {
    'same-module': swap(s.clash, ['if owner[name] != module {', '{']),
    'each-time': swap(s.clash, ['            clash.insert(name);', '            clash.insert(name);\n            println!("{name}");'], ['\n    for name in names {\n        if clash.contains(name) {\n            println!("{name}");\n        }\n    }', '']),
  },
  newer: {
    'as-text': swap(s.newer, ['    let (x, y) = (parts(a), parts(b));\n    for i in 0..3 {\n        if x[i] != y[i] {\n            return x[i] - y[i];\n        }\n    }\n    0', '    if a == b { 0 } else if a > b { 1 } else { -1 }']),
    'last-part': swap(s.newer, ['fn compare(a: &str, b: &str) -> i32 {', 'fn compare(a: &str, b: &str) -> i32 {\n    let mut last = 0;'], ['return', 'last ='], ['    0', '    last']),
    'no-dots': swap(s.newer, ['// This part cuts a version into its three numbers.\nfn parts(version: &str) -> Vec<i32> {\n    version.split(\'.\').map(|part| part.parse().unwrap()).collect()\n}', 'fn plain(version: &str) -> i32 {\n    version.replace(\'.\', "").parse().unwrap()\n}'], ['    let (x, y) = (parts(a), parts(b));\n    for i in 0..3 {\n        if x[i] != y[i] {\n            return x[i] - y[i];\n        }\n    }\n    0\n', '    plain(a) - plain(b)\n']),
  },
  'load-order': {
    'itself-first': swap(s['load-order'], ['    }\n    if let Some(others) = needs.get(name) {\n        for other in others {\n            load(other, needs, loaded);\n        }\n    }\n    println!("{name}");\n    loaded.insert(name.to_string());', '    }\n    println!("{name}");\n    loaded.insert(name.to_string());\n    if let Some(others) = needs.get(name) {\n        for other in others {\n            load(other, needs, loaded);\n        }\n    }']),
    twice: swap(s['load-order'], ['    println!("{name}");\n    loaded.insert(name.to_string());', '    println!("{name}");']),
    'one-step': swap(s['load-order'], ['load(other, needs, loaded);', 'println!("{other}");']),
  },
}
export default slips
