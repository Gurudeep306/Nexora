import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'rust',
  starter: prog`
fn main() {
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    let numbers: Vec<i32> = input.lines().map(|line| line.parse().unwrap()).collect();
    let secret = numbers[0];
    let guess = numbers[1];

    println!("{guess} {secret}");
}
`,
  idioms: {
    answer: 'One chain: `if`, `else if`, `else`. The last case needs no question.',
    again: 'Call the boolean `found`, and `while !found` reads like a sentence.',
    seven: '`if` is a value in Rust: `let word = if used == 1 { "try" } else { "tries" };`.',
    close: 'Shorter, without a loop: `"*".repeat(away)`, with `away` as a `usize`.',
    parking: '`price.min(100)` stops the price in one word.',
    board: '`(row + col) % 2` changes with every step, right or down.',
  },
  tasks: {
    parking: {
      starter: prog`
fn main() {
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut lines = input.lines();
    let cars: i32 = lines.next().unwrap().parse().unwrap();
    let hours: Vec<i32> = lines.next().unwrap().split_whitespace().map(|w| w.parse().unwrap()).collect();

    println!("{cars} {hours:?}");
}
`,
    },
    board: {
      starter: prog`
fn main() {
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    let n: i32 = input.trim().parse().unwrap();

    println!("{n}");
}
`,
    },
  },
  questions: {
    points: { code: 'let age = {=age};\nlet mut points = 0;\nif age >= 12 {\n    points += 1;\n}\nif age < 12 || age > 60 {\n    points += 10;\n}\nif !(age < 18) {\n    points += 100;\n}\nprintln!("{points}");' },
    triangle: { code: 'let mut count = 0;\nfor r in 1..={=n} {\n    for _ in 1..=r {\n        count += 1;\n    }\n}\nprintln!("{count}");' },
    chain: { code: 'let n = {=n};\nif n >= {=a} {\n    println!("{=x}");\n} else if n >= {=b} {\n    println!("{=y}");\n} else {\n    println!("{=z}");\n}' },
    sum: { code: 'let mut total = 0;\nfor i in 1..{=n} {\n    total += i;\n}\nprintln!("{total}");', line: 2, fix: 'for i in 1..={=n} {', why: '`1..{=n}` stops one before its end, so {=n} is never added. `..=` includes it.' },
    guard: { code: 'let x = 0;\nif x {=cmp} 0 {=op} 10 / x > 2 {\n    println!("yes");\n} else {\n    println!("no");\n}', prints: ['no\n', 'yes\n'] },
    halves: { code: 'let mut n = {=n};\nlet mut rounds = 0;\nwhile n > 1 {\n    n = n / 2;\n    rounds += 1;\n}\nprintln!("{rounds} {n}");' },
    stairs: { code: 'for r in 1..={=n} {\n    for _ in 1..={=n} {\n        print!("*");\n    }\n    println!();\n}', line: 2, fix: '    for _ in 1..=r {', why: 'Every row gets {=n} stars. The inner loop has to end at the number of the row.' },
    'two-ifs': { code: 'let mut n = {=n};\nif n % 3 == 0 {\n    n = n + 1;\n}\nif n % 2 == 0 {\n    n = n + 10;\n}\nprintln!("{n}");' },
    largest: { code: 'let temps = [{=a}, {=b}, {=c}];\nlet mut best = 0;\nfor t in temps {\n    if t > best {\n        best = t;\n    }\n}\nprintln!("{best}");', line: 2, fix: 'let mut best = temps[0];', why: 'All of them are below 0, so nothing ever beats the 0. Start with the first number of the list.' },
    skip: { code: 'let mut total = 0;\nfor i in 1..=10 {\n    if i % 2 == 0 {\n        continue;\n    }\n    if i > {=m} {\n        break;\n    }\n    total += i;\n}\nprintln!("{total}");' },
  },
}
export default pack
