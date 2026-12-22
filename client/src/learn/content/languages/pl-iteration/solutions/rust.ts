import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'
import { main, READ } from '../in/rust'

const solutions: PackSolutions = {
  groups: main(
    READ +
      prog`
    let xs: Vec<i32> = text.split_whitespace().map(|w| w.parse().unwrap()).collect();
    let mut it = xs.iter();
    while let Some(many) = it.next() {
        let mut sum = 0;
        for _ in 0..*many {
            sum += it.next().unwrap();
        }
        println!("{sum}");
    }
`,
  ),
  winners: main(
    READ +
      prog`
    let mut words = text.split_whitespace();
    let n: usize = words.next().unwrap().parse().unwrap();
    let names: Vec<&str> = words.by_ref().take(n).collect();
    let marks: Vec<i32> = words.map(|w| w.parse().unwrap()).collect();
    let mut rows: Vec<_> = names.iter().zip(marks).collect();
    rows.sort_by(|a, b| b.1.cmp(&a.1));
    for (i, (name, _)) in rows.iter().enumerate() {
        println!("{} {name}", i + 1);
    }
`,
  ),
  sale: main(
    READ +
      prog`
    let prices: Vec<i32> = text.split_whitespace().map(|w| w.parse().unwrap()).collect();
    let fresh: Vec<i32> = prices.iter().filter(|p| **p >= 100).map(|p| p - 10).collect();
    for p in &fresh {
        println!("{p}");
    }
    println!("total {}", fresh.iter().sum::<i32>());
`,
  ),
  mirror: main(
    READ +
      prog`
    let mut words = text.split_whitespace();
    let n: u32 = words.next().unwrap().parse().unwrap();
    let k: usize = words.next().unwrap().parse().unwrap();
    for x in (n + 1..).filter(|x| mirror(*x)).take(k) {
        println!("{x}");
    }
`,
    prog`
fn mirror(x: u32) -> bool {
    let s = x.to_string();
    s == s.chars().rev().collect::<String>()
}

`,
  ),
  turns: main(
    READ +
      prog`
    let mut words = text.split_whitespace();
    let mut first = steps(words.next().unwrap().parse().unwrap());
    let mut second = steps(words.next().unwrap().parse().unwrap());
    loop {
        let (x, y) = (first.next(), second.next());
        if x.is_none() && y.is_none() {
            break;
        }
        for v in x.iter().chain(&y) { // an Option is walked like a list of 0 or 1
            println!("{v}");
        }
    }
`,
    prog`
fn steps(start: u32) -> impl Iterator<Item = u32> {
    let mut x = start;
    std::iter::from_fn(move || {
        let now = x;
        x = match now {
            0 => return None,
            1 => 0,
            _ if now % 2 == 0 => now / 2,
            _ => 3 * now + 1,
        };
        Some(now)
    })
}

`,
  ),
}
export default solutions
