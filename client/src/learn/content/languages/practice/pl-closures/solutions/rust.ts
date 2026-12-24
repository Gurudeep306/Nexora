import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'two-ways': prog`
fn show_all(xs: &[i32], f: impl Fn(i32) -> i32) {
    for &x in xs {
        println!("{}", f(x));
    }
}

fn main() {
    // This part reads xs.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let xs: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();

    show_all(&xs, |n| n * 2);
    show_all(&xs, |n| n * n);
}
`,
  'two-counters': prog`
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
    let mut two = make_counter();
    for &person in &people {
        if person == 1 {
            println!("{}", one());
        } else {
            println!("{}", two());
        }
    }
}
`,
  'first-above': prog`
fn find_first(xs: &[i32], test: impl Fn(i32) -> bool) {
    for &x in xs {
        if test(x) {
            println!("{}", x);
            return;
        }
    }
    println!("none");
}

fn main() {
    // This part reads limit and xs.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let limit: i32 = parts.next().unwrap().parse().unwrap();
    let xs: Vec<i32> = parts.map(|word| word.parse().unwrap()).collect();

    find_first(&xs, |x| x > limit);
}
`,
  recipe: prog`
fn main() {
    // This part reads x and steps.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let mut x: i32 = parts.next().unwrap().parse().unwrap();
    let steps: Vec<i32> = parts.map(|word| word.parse().unwrap()).collect();

    let mut recipe: Vec<fn(i32) -> i32> = Vec::new();
    for &step in &steps {
        if step == 1 {
            recipe.push(|n| n + 3);
        } else if step == 2 {
            recipe.push(|n| n * 2);
        } else {
            recipe.push(|n| n * n);
        }
    }
    for f in &recipe {
        x = f(x);
    }
    println!("{}", x);
}
`,
}
export default solutions
