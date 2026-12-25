import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  digits: prog`
fn digit_sum(mut n: u32) -> u32 {
    let mut total = 0;
    while n > 0 {
        total += n % 10;
        n /= 10;
    }
    total
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    for word in text.split_whitespace().skip(1) {
        println!("{}", digit_sum(word.parse().unwrap()));
    }
}
`,
  remember: prog`
fn remember(held: &mut Vec<Vec<i32>>, number: i32) {
    let page = vec![number; 1000];
    held.push(page);
    if held.len() > 3 {
        held.remove(0);
    }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut held = Vec::new();
    for word in text.split_whitespace().skip(1) {
        remember(&mut held, word.parse().unwrap());
    }
    for page in &held {
        print!("{} ", page[0]);
    }
    println!();
}
`,
  countdown: prog`
fn countdown(n: usize) -> Vec<usize> {
    let mut xs = vec![0; n];
    for i in 0..n {
        xs[i] = n - i;
    }
    xs
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let n: usize = line.trim().parse().unwrap();
    for x in countdown(n) {
        print!("{x} ");
    }
    println!();
}
`,
  raised: prog`
fn raised(marks: &[i32]) -> Vec<i32> {
    let mut fresh = Vec::new();
    for m in marks {
        fresh.push(m + 10);
    }
    fresh
}

fn show(xs: &[i32]) {
    for x in xs {
        print!("{x} ");
    }
    println!();
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let marks: Vec<i32> = text.split_whitespace().skip(1).map(|word| word.parse().unwrap()).collect();
    let fresh = raised(&marks);
    show(&marks);
    show(&fresh);
}
`,
  fits: prog`
fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let n: Vec<u32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    let (stack, frame, calls) = (n[0], n[1], n[2]);
    let fit = stack / frame;
    println!("{fit}");
    println!("{}", if calls <= fit { "fits" } else { "too deep" });
}
`,
}
export default solutions
