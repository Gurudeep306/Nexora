import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/rust'

const slips: PackSlips = {
  'digits-back': {
    nothing: swap(s['digits-back'], ['\n    println!("{}", n % 10);\n    n = n / 10;', '']),
    whole: swap(s['digits-back'], ['    println!("{}", n % 10);\n    n = n / 10;\n    while n > 0 {\n        println!("{}", n % 10);', '    println!("{}", n);\n    n = n / 10;\n    while n > 0 {\n        println!("{}", n);']),
  },
  rain: {
    'every-day': swap(s.rain, ['        if mm > 0 {\n            wet += 1;\n        }', '        wet += 1;']),
    last: swap(s.rain, ['        total += mm;', '        total = mm;']),
  },
  over: {
    minus: swap(s.over, ['        } else {\n            runs += ball;\n        }', '        }\n        runs += ball;']),
    swapped: swap(s.over, ['    println!("{}/{}", runs, wickets);', '    println!("{}/{}", wickets, runs);']),
  },
  'runner-up': {
    highest: swap(s['runner-up'], ['        if score < highest && (!found || score > second) {', '        if !found || score > second {']),
    'from-zero': swap(s['runner-up'], ['        if score < highest && (!found || score > second) {', '        if score < highest && score > second {']),
    'not-kept': swap(s['runner-up'], ['    let mut highest = scores[0];\n    for &score in &scores {\n        if score > highest {\n            highest = score;\n        }\n    }\n    let mut second = 0;\n    let mut found = false;\n    for &score in &scores {\n        if score < highest && (!found || score > second) {', '    let mut highest = scores[0];\n    let mut second = 0;\n    let mut found = false;\n    for &score in &scores {\n        if score > highest {\n            highest = score;\n        } else if score < highest && (!found || score > second) {']),
    places: swap(s['runner-up'], ['    let mut found = false;', '    let mut found = false;\n    let mut skipped = false;'], ['        if score < highest && (!found || score > second) {', '        if score == highest && !skipped {\n            skipped = true;\n        } else if !found || score > second {']),
    'first-below': swap(s['runner-up'], ['        if score < highest && (!found || score > second) {', '        if score < highest && !found {']),
  },
}
export default slips
