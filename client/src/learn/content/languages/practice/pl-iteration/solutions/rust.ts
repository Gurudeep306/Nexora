import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  better: prog`
fn main() {
    // This part reads n, the old marks and the new ones.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut words = text.split_whitespace();
    let n: usize = words.next().unwrap().parse().unwrap();
    let marks: Vec<i32> = words.map(|word| word.parse().unwrap()).collect();
    let (old, now) = marks.split_at(n);

    let mut count = 0;
    let mut gained = 0;
    for (before, after) in old.iter().zip(now) {
        if after > before {
            count += 1;
            gained += after - before;
        }
    }
    println!("{count} {gained}");
}
`,
  bicycle: prog`
fn main() {
    // This part reads price and money, day by day.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut words = text.split_whitespace();
    let price: i32 = words.next().unwrap().parse().unwrap();
    let money: Vec<i32> = words.map(|word| word.parse().unwrap()).collect();

    let mut saved = 0;
    let mut day = None;
    for (i, coins) in money.iter().enumerate() {
        saved += coins;
        if saved >= price {
            day = Some(i + 1);
            break;
        }
    }
    match day {
        Some(number) => println!("{number}"),
        None => println!("not yet"),
    }
}
`,
  'short-name': prog`
fn main() {
    // This part reads the line name.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let name = text.trim_end();

    let short: String = name
        .split(' ')
        .filter_map(|word| word.chars().next())
        .filter(|letter| letter.is_uppercase())
        .collect();
    println!("{short}");
}
`,
  'empty-shop': prog`
fn main() {
    // This part reads the visits: a list of pairs.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut visits: Vec<(i32, i32)> = Vec::new();
    for line in text.lines().skip(1) {
        let (begin, end) = line.split_once(' ').unwrap();
        visits.push((begin.parse().unwrap(), end.parse().unwrap()));
    }

    visits.sort();
    let mut empty = 0;
    let mut latest = visits[0].1;
    for (begin, end) in visits {
        if begin > latest {
            empty += begin - latest;
        }
        latest = latest.max(end);
    }
    println!("{empty}");
}
`,
}
export default solutions
