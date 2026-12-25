import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/rust'

const slips: PackSlips = {
  'clock-on': {
    untouched: prog`
fn move_on(hour: &mut i32, minute: &mut i32, passed: i32) {
    let mut h = *hour;
    let mut m = *minute + passed;
    if m >= 60 {
        m -= 60;
        h = (h + 1) % 24;
    }
    let _ = (h, m);
}

fn main() {
    // This part reads hour, minute and passed.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let mut hour: i32 = parts.next().unwrap().parse().unwrap();
    let mut minute: i32 = parts.next().unwrap().parse().unwrap();
    let passed: i32 = parts.next().unwrap().parse().unwrap();

    move_on(&mut hour, &mut minute, passed);
    println!("{} {}", hour, minute);
}
`,
    seventy: swap(s['clock-on'], ['fn move_on(hour: &mut i32, minute: &mut i32, passed: i32) {\n    *minute += passed;\n    if *minute >= 60 {\n        *minute -= 60;\n        *hour = (*hour + 1) % 24;\n    }', 'fn move_on(_hour: &mut i32, minute: &mut i32, passed: i32) {\n    *minute += passed;']),
    sixty: swap(s['clock-on'], ['    if *minute >= 60 {', '    if *minute > 60 {']),
  },
  'back-of-queue': {
    lost: swap(s['back-of-queue'], ['    let first = queue[0];\n    for i in 1..queue.len() {\n        queue[i - 1] = queue[i];\n    }\n    let last = queue.len() - 1;\n    queue[last] = first;', '    for i in 1..queue.len() {\n        queue[i - 1] = queue[i];\n    }\n    let last = queue.len() - 1;\n    queue[last] = queue[0];']),
    same: prog`
fn next_turn(queue: &mut Vec<i32>) {
    // nothing reaches the list
}

fn main() {
    // This part reads queue.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut queue: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();

    for x in &queue {
        print!("{} ", x);
    }
    println!();
}
`,
  },
  pour: {
    spill: swap(s.pour, ['(room - *to).min(*from)', '*from']),
    magic: swap(s.pour, ['*from -= amount;\n', '']),
  },
  'in-place': {
    spoiled: prog`
fn in_place(row: &mut Vec<i32>) -> usize {
    row.sort();
    let own = &*row;
    let mut count = 0;
    for i in 0..row.len() {
        if own[i] == row[i] {
            count += 1;
        }
    }
    count
}

fn main() {
    // This part reads row.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let row: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();

    let mut row = row;
    println!("{}", in_place(&mut row));
    for height in &row {
        print!("{} ", height);
    }
    println!();
}
`,
    movers: swap(s['in-place'], ['own[i] == row[i]', 'own[i] != row[i]']),
  },
}
export default slips
