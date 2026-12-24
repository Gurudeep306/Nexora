import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'last-empty': prog`
fn main() {
    // This part reads customers.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let customers: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();

    let mut hour = 0;
    let mut last = 0;
    for &count in &customers {
        hour += 1;
        if count == 0 {
            last = hour;
        }
    }
    println!("{}", last);
}
`,
  cinema: prog`
use std::sync::atomic::{AtomicI32, Ordering::Relaxed};

static INSIDE: AtomicI32 = AtomicI32::new(0);

fn enter() {
    INSIDE.fetch_add(1, Relaxed);
}

fn leave() {
    INSIDE.fetch_sub(1, Relaxed);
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
  'best-week': prog`
fn main() {
    // This part reads weeks and km.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let weeks: usize = parts.next().unwrap().parse().unwrap();
    let km: Vec<i32> = parts.map(|word| word.parse().unwrap()).collect();

    let mut best = 0;
    let mut most = -1;
    for week in 0..weeks {
        let mut sum = 0;
        for day in 0..4 {
            sum += km[week * 4 + day];
        }
        if sum > most {
            most = sum;
            best = week + 1;
        }
    }
    println!("{} {}", best, most);
}
`,
  bell: prog`
use std::sync::atomic::{AtomicI32, Ordering::Relaxed};

fn ring(now: i32) -> bool {
    static LAST: AtomicI32 = AtomicI32::new(-5);
    if now - LAST.load(Relaxed) < 5 {
        return false;
    }
    LAST.store(now, Relaxed);
    true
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
}
export default solutions
