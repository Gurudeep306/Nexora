import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'rust',
  tasks: {
    'two-ways': {
      starter: prog`
fn show_all(xs: &[i32], f: impl Fn(i32) -> i32) {
    // your code here
}

fn main() {
    // This part reads xs.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let xs: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();

    show_all(&xs, |n| n * 2);
    // and once more, with a function that squares
}
`,
      idiom: '`xs.iter().map(|n| n * 2)` does it without a loop.',
    },
    'two-counters': {
      starter: prog`
fn make_counter() -> impl FnMut() -> i32 {
    let mut last = 0;
    move || {
        last += 1;
        last
    }
}

fn main() {
    // This part reads people.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let people: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();

    let mut one = make_counter();
    for _ in &people {
        // everybody asks the same counter
        println!("{}", one());
    }
}
`,
      idiom: '`FnMut` says that calling it changes something inside. That is why `one` has to be `mut`.',
    },
    'first-above': {
      starter: prog`
fn find_first(xs: &[i32], test: impl Fn(i32) -> bool) {
    // your code here
    println!("none");
}

fn main() {
    // This part reads limit and xs.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let limit: i32 = parts.next().unwrap().parse().unwrap();
    let xs: Vec<i32> = parts.map(|word| word.parse().unwrap()).collect();

    find_first(&xs, |x| x != limit); // not the right question yet
}
`,
      idiom: 'The library has it: `xs.iter().find(|&&x| x > limit)` gives an `Option`.',
    },
    recipe: {
      starter: prog`
fn main() {
    // This part reads x and steps.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let mut x: i32 = parts.next().unwrap().parse().unwrap();
    let steps: Vec<i32> = parts.map(|word| word.parse().unwrap()).collect();

    // your code here: Vec<fn(i32) -> i32> is the type of a list of functions
    x += steps.len() as i32;
    println!("{}", x);
}
`,
      idiom: 'Closures that remember something need a box: `Vec<Box<dyn Fn(i32) -> i32>>`.',
    },
  },
}
export default pack
