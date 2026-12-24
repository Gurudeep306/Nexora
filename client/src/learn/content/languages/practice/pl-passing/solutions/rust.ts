import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'clock-on': prog`
fn move_on(hour: &mut i32, minute: &mut i32, passed: i32) {
    *minute += passed;
    if *minute >= 60 {
        *minute -= 60;
        *hour = (*hour + 1) % 24;
    }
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
  'back-of-queue': prog`
fn next_turn(queue: &mut Vec<i32>) {
    let first = queue[0];
    for i in 1..queue.len() {
        queue[i - 1] = queue[i];
    }
    let last = queue.len() - 1;
    queue[last] = first;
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
  pour: prog`
fn pour(from: &mut i32, to: &mut i32, room: i32) {
    let amount = (room - *to).min(*from);
    *from -= amount;
    *to += amount;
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
  'in-place': prog`
fn in_place(row: &[i32]) -> usize {
    let mut own = row.to_vec();
    own.sort();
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

    println!("{}", in_place(&row));
    for height in &row {
        print!("{} ", height);
    }
    println!();
}
`,
}
export default solutions
