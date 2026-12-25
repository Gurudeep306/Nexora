import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/rust'

const slips: PackSlips = {
  station: {
    'with-brackets': swap(s.station, ['println!("{inside}");', 'if inside == "none" { println!("none") } else { println!("({inside})") }']),
    'first-close': swap(s.station, ["    if let Some((_, rest)) = s.split_once('(') {\n        if let Some((piece, _)) = rest.split_once(')') {\n            inside = piece;", "    if let (Some(open), Some(close)) = (s.find('('), s.find(')')) {\n        if open < close {\n            inside = &s[open + 1..close];"]),
    'to-the-end': swap(s.station, ["        if let Some((piece, _)) = rest.split_once(')') {\n            inside = piece;", "        if rest.contains(')') {\n            inside = rest;"]),
  },
  surname: {
    'comma-end': swap(s.surname, ['println!("{}",', 'println!("{}, ",']),
    glued: swap(s.surname, ['names.push(format!("{last} {first}")),', 'names.push(format!("{last}{first}")),']),
    lost: swap(s.surname, ['names.push(name.to_string()),', '{}']),
  },
  playlist: {
    'no-zero': swap(s.playlist, ['println!("{}:{:02}",', 'println!("{}:{}",']),
    hundred: swap(s.playlist, ['    let mut total = 0;', '    let mut all_minutes = 0;\n    let mut all_seconds = 0;'], ['        total += minutes.parse::<i32>().unwrap() * 60 + seconds.parse::<i32>().unwrap();\n    }\n    println!("{}:{:02}", total / 60, total % 60);', '        all_minutes += minutes.parse::<i32>().unwrap();\n        all_seconds += seconds.parse::<i32>().unwrap();\n    }\n    println!("{all_minutes}:{all_seconds:02}");']),
  },
  lakhs: {
    threes: swap(s.lakhs, ['>= 3 && left % 2 == 1', '% 3 == 0']),
    twos: swap(s.lakhs, ['>= 3 && left % 2 == 1', '% 2 == 0']),
    front: swap(s.lakhs, ['i > 0 && left', 'left']),
  },
}
export default slips
