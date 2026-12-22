import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  thrice: prog`
fn grow(n: i32) -> i32 {
    n + 10
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let mut x: i32 = line.trim().parse().unwrap();
    x = grow(x);
    x = grow(x);
    x = grow(x);
    println!("{x}");
}
`,
  swap: prog`
fn swap(p: &mut i32, q: &mut i32) {
    let old = *p;
    *p = *q;
    *q = old;
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let nums: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    let (mut a, mut b) = (nums[0], nums[1]);
    swap(&mut a, &mut b);
    println!("{a} {b}");
}
`,
  raise: prog`
fn raise_all(xs: &mut Vec<i32>, k: i32) {
    for x in xs {
        *x += k;
    }
}

fn main() {
    let mut lines = std::io::stdin().lines();
    let k: i32 = lines.next().unwrap().unwrap().trim().parse().unwrap();
    let line = lines.next().unwrap().unwrap();
    let mut xs: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    raise_all(&mut xs, k);
    let words: Vec<String> = xs.iter().map(|x| x.to_string()).collect();
    println!("{}", words.join(" "));
}
`,
}
export default solutions
