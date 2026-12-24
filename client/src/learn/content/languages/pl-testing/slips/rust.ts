import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/rust'

const slips: PackSlips = {
  changed: {
    overlap: swap(right.changed, ['numbers.chunks(2)', 'numbers.windows(2)']),
    agree: swap(right.changed, ['pair[0] != pair[1]', 'pair[0] == pair[1]']),
    zero: swap(right.changed, ['    if changed == 0 {\n        println!("safe");\n    } else {\n        println!("{changed} changed");\n    }', '    println!("{changed} changed");']),
    first: swap(right.changed, ['            changed += 1;\n', '            changed += 1;\n            break;\n']),
  },
  differ: {
    newest: swap(right.differ, ['    for n in 0', '    let mut answer = "same".to_string();\n    for n in 0'], ['            println!("{n}");\n            return;\n        }\n    }\n    println!("same");', '            answer = n.to_string();\n        }\n    }\n    println!("{answer}");']),
    every: swap(right.differ, ['    for n in 0', '    let mut found = false;\n    for n in 0'], ['            println!("{n}");\n            return;\n        }\n    }\n    println!("same");', '            println!("{n}");\n            found = true;\n        }\n    }\n    if !found {\n        println!("same");\n    }']),
    soon: swap(right.differ, ['    for n in 0..=top {\n        if slow(n) != quick(n) {\n            println!("{n}");\n            return;\n        }\n    }\n    println!("same");', '    let n = 0;\n    if n <= top && slow(n) != quick(n) {\n        println!("{n}");\n    } else {\n        println!("same");\n    }']),
    short: swap(right.differ, ['0..=top', '0..top']),
    top: swap(right.differ, ['0..=top', 'top..=top']),
  },
  ago: {
    nothing: swap(right.ago, ['    if minutes == 0 {\n        return "just now".to_string();\n    }\n', '']),
    plural: swap(right.ago, ['if number == 1 { "" } else { "s" }', '"s"']),
    late: swap(right.ago, ['minutes < 60', 'minutes <= 60']),
  },
  carts: {
    shared: swap(right.carts, ['"new" => total = 0', '"new" => {}']),
    only: swap(right.carts, ['total += price', 'total = price']),
  },
  report: {
    always: swap(right.report, ['        }\n    }\n    println!("{passed} of {tests} passed");', '        }\n        println!("{passed} of {tests} passed");\n    }']),
    stops: swap(right.report, ['{got}, not {want}");\n', '{got}, not {want}");\n            break;\n']),
    turned: swap(right.report, ['{got}, not {want}', '{want}, not {got}']),
  },
}
export default slips
