import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const read = prog`
use std::io;

fn main() {
    let input = io::read_to_string(io::stdin()).unwrap();
    let mut lines = input.lines();
    let place = lines.next().unwrap();
    let mut parts = lines.next().unwrap().split_whitespace();
    let bill: i32 = parts.next().unwrap().parse().unwrap();
    let people: i32 = parts.next().unwrap().parse().unwrap();

    println!("{place}: {bill} rupees for {people} people");
}
`
/** More lines at the end of `main`. */
const more = (code: string, lines: string) => code.replace(/}\n$/, () => lines + '}\n')
const share = more(read, `    println!("Each: {}, left over: {}", bill / people, bill % people);
`)
const tip = more(swap(share, ['let people: i32 = parts.next().unwrap().parse().unwrap();\n', 'let people: i32 = parts.next().unwrap().parse().unwrap();\n    let percent: i32 = lines.next().unwrap().parse().unwrap();\n']), `
    let tip = (bill * percent) as f64 / 100.0;
    let total = bill as f64 + tip;
    println!("With tip: {total:.2}");
`)
const tidy = more(tip, `    println!("Tip {tip:10.2}");
    println!("Each{:10.2}", total / people as f64);
`)

const solutions: PackSolutions = {
  read,
  share,
  tip,
  tidy,
  notes: prog`
use std::io;

fn main() {
    let input = io::read_to_string(io::stdin()).unwrap();
    let mut amount: i32 = input.trim().parse().unwrap();

    let n500 = amount / 500;
    amount %= 500;
    let n100 = amount / 100;
    amount %= 100;
    println!("{n500} {n100} {} {}", amount / 10, amount % 10);
}
`,
  secret: prog`
use std::io;

fn main() {
    let input = io::read_to_string(io::stdin()).unwrap();
    let (first, second) = input.trim().split_once(' ').unwrap();
    let letter: u8 = first.as_bytes()[0];
    let k: u8 = second.parse().unwrap();

    let place = letter - b'A';
    let place = (place + k) % 26;
    println!("{}", (b'A' + place) as char);
}
`,
}
export default solutions
