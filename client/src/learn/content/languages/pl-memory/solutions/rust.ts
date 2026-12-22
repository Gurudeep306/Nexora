import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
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
  total: prog`
fn total(n: u64) -> u64 {
    let mut sum = 0;
    for i in 1..=n {
        sum += i;
    }
    sum
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    println!("{}", total(line.trim().parse().unwrap()));
}
`,
}
export default solutions
