import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'rust',
  tasks: {
    'clock-on': {
      starter: prog`
fn move_on(hour: &mut i32, minute: &mut i32, passed: i32) {
    // your code here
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
      idiom: 'The `&mut` in the call is a warning sign for readers: this variable may change.',
    },
    'back-of-queue': {
      starter: prog`
fn next_turn(queue: &mut Vec<i32>) {
    // your code here
}

fn main() {
    // This part reads queue.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut queue: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();

    next_turn(&mut queue);
    for x in &queue {
        print!("{} ", x);
    }
    println!();
}
`,
      idiom: 'The library has it: `queue.rotate_left(1)`.',
    },
    pour: {
      starter: prog`
fn pour(from: &mut i32, to: &mut i32, room: i32) {
    // your code here
}

fn main() {
    // This part reads first, second and room.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let mut first: i32 = parts.next().unwrap().parse().unwrap();
    let mut second: i32 = parts.next().unwrap().parse().unwrap();
    let room: i32 = parts.next().unwrap().parse().unwrap();

    pour(&mut first, &mut second, room);
    println!("{} {}", first, second);
}
`,
      idiom: '`a.min(b)` gives the smaller of two. An `if` around two values does the same.',
    },
    'in-place': {
      starter: prog`
fn in_place(row: &mut Vec<i32>) -> usize {
    // this sorts the caller's own row
    row.sort();
    0 // your code here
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
      idiom: "`&[i32]` can only be looked at. To sort the caller's row, both sides would have to write `&mut`.",
    },
  },
}
export default pack
