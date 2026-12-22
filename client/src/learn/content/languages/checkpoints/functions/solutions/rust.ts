import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const MAIN = 'fn main() {\n'
/** More lines at the end of `main`. */
const more = (code: string, lines: string) => code.replace(/}\n$/, () => lines + '}\n')
const UNITS = 'let units: i32 = words.next().unwrap().parse().unwrap();\n'
const KIND = 'let kind = words.next().unwrap();\n'
const energy = prog`
fn energy(units: i32) -> i32 {
    if units <= 100 {
        units * 3
    } else if units <= 300 {
        300 + (units - 100) * 5
    } else {
        1300 + (units - 300) * 8
    }
}

fn main() {
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut words = input.split_whitespace();
    let units: i32 = words.next().unwrap().parse().unwrap();

    println!("Energy: {}", energy(units));
}
`
const total = more(
  swap(energy, [MAIN, `fn fixed(kind: &str) -> i32 {
    if kind == "shop" { 120 } else { 50 }
}

${MAIN}`], [UNITS, `${UNITS}    ${KIND}`]),
  `    let total = energy(units) + fixed(kind);
    println!("Fixed: {}", fixed(kind));
    println!("Total: {total}");
`,
)
const late = more(
  swap(total, [MAIN, `fn late(amount: i32, months: i32) -> i32 {
    if months == 0 {
        return amount;
    }
    late(amount + amount * 2 / 100, months - 1)
}

${MAIN}`], [KIND, `${KIND}    let months: i32 = words.next().unwrap().parse().unwrap();\n`]),
  `    let amount = late(total, months);
    println!("After {months} months: {amount}");
`,
)
const offer = more(
  swap(late, [MAIN, `fn hundred_off(amount: i32) -> i32 {
    amount - 100
}

fn tenth_off(amount: i32) -> i32 {
    amount - amount / 10
}

fn cheaper(amount: i32, first: fn(i32) -> i32, second: fn(i32) -> i32) -> i32 {
    first(amount).min(second(amount))
}

${MAIN}`]),
  `    println!("To pay: {}", cheaper(amount, hundred_off, tenth_off));
`,
)

const solutions: PackSolutions = {
  energy,
  total,
  late,
  offer,
  tiles: prog`
fn tile(a: i32, b: i32) -> i32 {
    if b == 0 {
        return a;
    }
    tile(b, a % b)
}

fn main() {
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut words = input.split_whitespace();
    let w: i32 = words.next().unwrap().parse().unwrap();
    let h: i32 = words.next().unwrap().parse().unwrap();

    println!("{}", tile(w, h));
}
`,
  repair: prog`
fn repair(xs: &mut Vec<i32>) {
    for i in 1..xs.len() {
        if xs[i] == -1 {
            xs[i] = xs[i - 1];
        }
    }
}

fn main() {
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut readings: Vec<i32> = input.split_whitespace().map(|word| word.parse().unwrap()).collect();

    repair(&mut readings);
    for x in &readings {
        print!("{x} ");
    }
    println!();
}
`,
}
export default solutions
