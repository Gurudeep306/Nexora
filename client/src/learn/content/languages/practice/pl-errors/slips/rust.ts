import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/rust'

const slips: PackSlips = {
  again: {
    'goes-on': swap(s.again, ['                answered = true;\n                break;', '                answered = true;']),
    'made-zero': swap(s.again, ['        match word.parse::<i32>() {\n            Ok(tickets) => {\n                println!("{tickets} tickets");\n                answered = true;\n                break;\n            }\n            Err(_) => println!("again"),\n        }', '        let tickets: i32 = word.parse().unwrap_or(0);\n        println!("{tickets} tickets");\n        answered = true;\n        break;']),
    'still-nobody': swap(s.again, ['    if !answered {\n        println!("nobody answered");\n    }', '    println!("nobody answered {}", if answered { "" } else { "" });']),
  },
  seat: {
    'seat-zero': swap(s.seat, ['seat < 1', 'seat < 0']),
    'not-marked': swap(s.seat, ['    }\n    taken[place] = true;', '    }']),
    'one-reason': swap(s.seat, ['Err("already taken".to_string());', 'Err("no such seat".to_string());']),
  },
  clock: {
    'no-limits': swap(s.clock, ['    let m = to_int(after)?;\n    if h < 0 || h > 23 || m < 0 || m > 59 {\n        return Err("not on the clock".to_string());\n    }', '    let m = to_int(after)?;']),
    'one-too-many': swap(s.clock, ['23 || m < 0 || m > 59', '24 || m < 0 || m > 60']),
  },
  group: {
    'half-paid': swap(s.group, ['fn pay(have: i32, words: &[&str]) -> Result<i32, String> {\n    let mut left = have;', 'fn pay(left: &mut i32, words: &[&str]) -> Result<i32, String> {'], ['> left', '> *left'], ['        left -= amount;\n    }\n    Ok(left)', '        *left -= amount;\n    }\n    Ok(*left)'], ['        match pay(money, &words) {\n            Ok(left) => {\n                money = left;\n                println!("{money}");\n            }', '        match pay(&mut money, &words) {\n            Ok(left) => println!("{left}"),']),
    skipped: swap(s.group, ['word.parse().map_err(|_| "not a number".to_string())?;', 'word.parse().unwrap_or(0);']),
    'gives-up': swap(s.group, ['            Err(_) => println!("refused"),', '            Err(_) => {\n                println!("refused");\n                break;\n            }']),
  },
}
export default slips
