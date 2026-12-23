import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

/** More lines at the end of `main`. */
const more = (code: string, lines: string) => code.replace(/}\n$/, () => lines + '}\n')
const sum = prog`
fn main() {
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut words = input.split_whitespace();
    let n: i32 = words.next().unwrap().parse().unwrap();

    let mut total = 0;
    for _ in 0..n {
        let _item = words.next().unwrap();
        let pieces: i32 = words.next().unwrap().parse().unwrap();
        let price: i32 = words.next().unwrap().parse().unwrap();
        let money = pieces * price;
        total += money;
    }
    println!("{n} sales, {total} rupees");
}
`
const biggest = more(
  swap(sum, ['let _item', 'let item'], ['    let mut total = 0;\n', '    let mut total = 0;\n    let mut best = 0;\n    let mut best_item = "";\n'], ['        total += money;\n', `        total += money;
        if money > best {
            best = money;
            best_item = item;
        }
`]),
  `    println!("Biggest: {best_item}, {best}");
`,
)
const items = more(
  swap(
    biggest,
    ['fn main() {\n', 'use std::collections::HashMap;\n\nfn main() {\n'],
    ['    let mut best_item = "";\n', '    let mut best_item = "";\n    let mut sold: HashMap<&str, i32> = HashMap::new();\n    let mut names = Vec::new();\n'],
    ['        total += money;\n', `        total += money;
        if !sold.contains_key(item) {
            names.push(item);
        }
        *sold.entry(item).or_insert(0) += money;
`],
  ),
  `    for name in &names {
        println!("{name} {}", sold[name]);
    }
`,
)
const top = more(
  items,
  `
    names.sort_by(|a, b| sold[b].cmp(&sold[a]));
    for (i, name) in names.iter().take(3).enumerate() {
        println!("{}. {name} {}", i + 1, sold[name]);
    }
`,
)

const solutions: PackSolutions = {
  sum,
  biggest,
  items,
  top,
  seats: prog`
fn main() {
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut words = input.split_whitespace().skip(1);
    let k: usize = words.next().unwrap().parse().unwrap();

    let wanted = ".".repeat(k);
    for (i, row) in words.enumerate() {
        if row.contains(&wanted) {
            println!("{}", i + 1);
            return;
        }
    }
    println!("none");
}
`,
  both: prog`
use std::collections::BTreeSet;

fn main() {
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut lines = input.lines();
    let first: BTreeSet<&str> = lines.next().unwrap().split_whitespace().collect();
    let second: BTreeSet<&str> = lines.next().unwrap().split_whitespace().collect();

    for thing in &first {
        if second.contains(thing) {
            println!("{thing}");
        }
    }
}
`,
}
export default solutions
