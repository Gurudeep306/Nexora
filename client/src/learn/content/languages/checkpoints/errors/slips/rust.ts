import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/rust'

const slips: PackSlips = {
  read: {
    stops: swap(s.read, ['Err(_) => println!("Line {i}: not a number"),', 'Err(_) => {\n                println!("Line {i}: not a number");\n                break;\n            }']),
    'from-zero': swap(s.read, ['println!("Line {i}: not a number")', 'println!("Line {}: not a number", i - 1)']),
  },
  check: {
    'zero-ok': swap(s.check, ['amount <= 0', 'amount < 0']),
    'one-reason': swap(s.check, ['"not above 0"', '"not a number"']),
  },
  save: {
    overwrites: swap(s.save, [`    {
        let mut f = File::create(&path)?;
        for line in &good {
            writeln!(f, "{line}")?;
        }
    }`, `    for line in &good {
        let mut f = File::create(&path)?;
        writeln!(f, "{line}")?;
    }`]),
    'first-line': swap(s.save, ['.lines() {', '.lines().take(1) {']),
  },
  find: {
    'made-up': swap(s.find, ['{wanted}: no file', '{wanted}: most from nobody, 0']),
    'same-month': swap(s.find, ['most(wanted)', 'most(month)']),
  },
  second: {
    order: swap(s.second, ['            second = best;\n', '']),
    twice: swap(s.second, ['mark < best && ', '']),
  },
  warmest: {
    'from-zero': swap(s.warmest, ['Some(warmest) => println!("{warmest} {errors}")', 'Some(warmest) => println!("{} {errors}", warmest.max(&0))']),
    'zero-if-none': swap(s.warmest, ['println!("no readings")', 'println!("0 {errors}")']),
    'blank-too': swap(s.warmest, ['        if line.is_empty() {\n            continue;\n        }\n', '']),
  },
}
export default slips
