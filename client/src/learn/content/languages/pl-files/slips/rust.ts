import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/rust'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  save: {
    overwrites: swap(right.save, ['            writeln!(f, "{word}")?;', '            f = File::create("list.txt")?;\n            writeln!(f, "{word}")?;']),
    'one-line': swap(right.save, ['writeln!(f, "{word}")', 'write!(f, "{word}")']),
    spaces: swap(right.save, ['writeln!(f, "{word}")', 'write!(f, "{word} ")']),
  },
  total: {
    stops: swap(right.total, ['continue', 'break']),
    'counts-blank': swap(right.total, ['            continue;', '            items += 1;\n            continue;']),
  },
  sum: {
    'not-closed': swap(right.sum, ['        Err(_) => println!("bad line"),', '        Err(_) => {\n            println!("bad line");\n            return Ok(());\n        }']),
    partial: swap(right.sum, ['        total += line?.parse::<i32>()?;', '        match line?.parse::<i32>() {\n            Ok(n) => total += n,\n            Err(_) => break,\n        }']),
    'too-early': swap(right.sum, ['    match total_of(&f) {', '    let result = total_of(&f);\n    close(f);\n    match result {'], ['"bad line"),\n    }\n    close(f);', '"bad line"),\n    }']),
    uncaught: swap(right.sum, ['    match total_of(&f) {\n        Ok(total) => println!("{total}"),\n        Err(_) => println!("bad line"),\n    }', '    println!("{}", total_of(&f).unwrap());']),
  },
  best: {
    always: swap(right.best, ['score > best', 'score >= 0']),
    appends: swap(right.best, ['fs::write("best.txt", format!("{score}\\n"))?;', 'let old = fs::read_to_string("best.txt").unwrap_or_default();\n        fs::write("best.txt", format!("{old}{score}\\n"))?;']),
    'nothing-saved': swap(right.best, ['=> -1,', '=> 1000,']),
    'zero-lost': swap(right.best, ['=> -1,', '=> 0,']),
    'first-run': swap(right.best, ['match fs::read_to_string("best.txt") {\n        Ok(text) => text.trim().parse().unwrap(),\n        Err(_) => -1,                       // lower than any score\n    };', 'fs::read_to_string("best.txt")?.trim().parse().unwrap();']),
  },
}
export default slips
