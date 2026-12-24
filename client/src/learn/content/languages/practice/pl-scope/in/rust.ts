import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'rust',
  tasks: {
    'last-empty': {
      starter: prog`
fn main() {
    // This part reads customers.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let customers: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();

    // your code here
}
`,
      idiom: '`customers.iter().rposition(|&c| c == 0)` searches from the end.',
    },
    cinema: {
      starter: prog`
use std::sync::atomic::{AtomicI32, Ordering::Relaxed};

static INSIDE: AtomicI32 = AtomicI32::new(0);

fn enter() {
    // your code here: INSIDE.fetch_add adds, INSIDE.fetch_sub takes away
}

fn leave() {
    // your code here
}

fn main() {
    // This part reads moves.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let moves: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();

    for &step in &moves {
        if step == 1 {
            enter();
        } else {
            leave();
        }
    }
    println!("{}", INSIDE.load(Relaxed));
}
`,
      idiom: 'Rust would rather see `inside` handed over as `&mut i32`. Then every line shows who changes it.',
    },
    'best-week': {
      starter: prog`
fn main() {
    // This part reads weeks and km.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let weeks: usize = parts.next().unwrap().parse().unwrap();
    let km: Vec<i32> = parts.map(|word| word.parse().unwrap()).collect();

    // your code here
}
`,
      idiom: '`km.chunks(4)` hands you the weeks one by one.',
    },
    bell: {
      starter: prog`
use std::sync::atomic::{AtomicI32, Ordering::Relaxed};

fn ring(now: i32) -> bool {
    static LAST: AtomicI32 = AtomicI32::new(0);
    // your code here: LAST.load(Relaxed) reads, LAST.store(now, Relaxed) writes
    now >= LAST.load(Relaxed)
}

fn main() {
    // This part reads presses.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let presses: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();

    let mut rings = 0;
    for &now in &presses {
        if ring(now) {
            rings += 1;
        }
    }
    println!("{}", rings);
}
`,
      idiom: 'A closure would keep `last` to itself, with no atomic. You meet it at the end of this stage.',
    },
  },
}
export default pack
