import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'rust',
  tasks: {
    joined: {
      starter: prog`
fn joined(a: &[i32], b: &[i32]) -> Vec<i32> {
    Vec::new() // your code here
}

fn show(xs: &[i32]) {
    for x in xs {
        print!("{x} ");
    }
    println!();
}

fn main() {
    // This part reads the two lists.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut words = text.split_whitespace();
    let n: usize = words.next().unwrap().parse().unwrap();
    let rest: Vec<i32> = words.skip(1).map(|word| word.parse().unwrap()).collect();
    let (a, b) = rest.split_at(n);

    let fresh = joined(a, b);
    show(a);
    show(b);
    show(&fresh);
}
`,
      idiom: '`[a, b].concat()` does it in one step. The `&` promises that a and b stay as they are.',
    },
    photos: {
      starter: prog`
fn main() {
    let mut boxes = vec![0, 0, 0];
    let mut photos: Vec<Vec<i32>> = Vec::new();

    // This part reads one box after the other.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    for word in text.split_whitespace() {
        let number: usize = word.parse().unwrap();
        boxes[number - 1] += 1;
        // your code here
    }

    for photo in &photos {
        println!("{} {} {}", photo[0], photo[1], photo[2]);
    }
}
`,
      idiom: '`push(boxes)` would give the boxes away, and the compiler stops you. Copying has to be said: `clone()`.',
    },
    highest: {
      starter: prog`
fn main() {
    // This part reads the log.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();

    let best: Vec<&str> = Vec::new(); // your code here
    println!("{}", best.join(" "));
}
`,
      idiom: '`best = stack` would move the stack, and the next `push` would not compile. `clone` makes a second one.',
    },
    named: {
      starter: prog`
use std::collections::{HashMap, HashSet};

fn main() {
    let mut holds: HashMap<&str, i32> = HashMap::new(); // name -> number of its block

    // your code here
    // This part reads line by line: x is the name to change, y is new, none or a name.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    for line in text.lines() {
        let (x, y) = line.split_once(' ').unwrap();
        holds.insert(x, 0);
    }

    let alive: HashSet<i32> = HashSet::new(); // and here
    println!("{}", alive.len());
}
`,
      idiom: '`Rc` does this count for you: `Rc::clone` adds a name, and the last one to go frees the block.',
    },
  },
}
export default pack
