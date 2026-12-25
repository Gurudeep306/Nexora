import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'rust',
  tasks: {
    better: {
      starter: prog`
fn main() {
    // This part reads n, the old marks and the new ones.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut words = text.split_whitespace();
    let n: usize = words.next().unwrap().parse().unwrap();
    let marks: Vec<i32> = words.map(|word| word.parse().unwrap()).collect();
    let (old, now) = marks.split_at(n);

    let (count, gained) = (0, 0); // your code here
    println!("{count} {gained}");
}
`,
      idiom: '`zip` hands out the pairs, so no position can be wrong.',
    },
    bicycle: {
      starter: prog`
fn main() {
    // This part reads price and money, day by day.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut words = text.split_whitespace();
    let price: i32 = words.next().unwrap().parse().unwrap();
    let money: Vec<i32> = words.map(|word| word.parse().unwrap()).collect();

    let day: Option<usize> = None; // your code here
    match day {
        Some(number) => println!("{number}"),
        None => println!("not yet"),
    }
}
`,
      idiom: '`Option` says it openly: there may be no such day. No number has to stand for "none".',
    },
    'short-name': {
      starter: prog`
fn main() {
    // This part reads the line name.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let name = text.trim_end();

    println!("{name}"); // your code here
}
`,
      idiom: '`collect` can build a `String` straight from characters. No joining is needed.',
    },
    'empty-shop': {
      starter: prog`
fn main() {
    // This part reads the visits: a list of pairs.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut visits: Vec<(i32, i32)> = Vec::new();
    for line in text.lines().skip(1) {
        let (begin, end) = line.split_once(' ').unwrap();
        visits.push((begin.parse().unwrap(), end.parse().unwrap()));
    }

    let empty = 0; // your code here
    println!("{empty}");
}
`,
      idiom: 'Tuples compare by their first part, then by the second. So plain `sort()` is all it takes.',
    },
  },
}
export default pack
