import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'rust',
  starter: prog`
fn energy(units: i32) -> i32 {
    units * 0
}

fn main() {
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut words = input.split_whitespace();
    let units: i32 = words.next().unwrap().parse().unwrap();

    println!("Energy: {}", energy(units));
}
`,
  idioms: {
    energy: 'The last line without a semicolon is what the function hands back.',
    total: 'A text that is only read goes in as `&str`.',
    late: 'Two parts are enough: the simplest case, and one month plus the rest.',
    offer: '`first: fn(i32) -> i32` reads from left to right: a function from `i32` to `i32`.',
    tiles: '`if` is a value in Rust, so the whole function can be one `if … else …`.',
    repair: '`&mut` stands in both places: in the function and in the call.',
  },
  tasks: {
    tiles: { starter: prog`
fn main() {
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut words = input.split_whitespace();
    let w: i32 = words.next().unwrap().parse().unwrap();
    let h: i32 = words.next().unwrap().parse().unwrap();

    println!("{w} {h}");
}
` },
    repair: { starter: prog`
fn main() {
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    let readings: Vec<i32> = input.split_whitespace().map(|word| word.parse().unwrap()).collect();

    for x in &readings {
        print!("{x} ");
    }
    println!();
}
` },
  },
  questions: {
    inner: { top: 'fn twice(n: i32) -> i32 { n * 2 }\nfn more(n: i32) -> i32 { n + 1 }', code: 'println!("{}", {=f}({=g}({=n})));' },
    fresh: { top: 'fn add(n: i32) -> i32 {\n    let mut total = 0;\n    total += n;\n    total\n}', code: 'add({=a});\nprintln!("{}", add({=b}));' },
    steps: { top: 'fn f(n: i32) -> i32 {\n    if n == 0 {\n        return 0;\n    }\n    n + f(n - 2)\n}', code: 'println!("{}", f({=n}));' },
    lost: { top: 'fn add_tax(p: i32) -> i32 { p + 18 }', code: 'let price = {=p};\nadd_tax(price);\nprintln!("{price}");', line: 4, fix: 'let price = add_tax(price);', why: 'The function hands the new price back, but nobody keeps it. `price` is still {=p}.' },
    twice: { top: 'fn double_it(n: i32) -> i32 { n * 2 }\nfn again(f: fn(i32) -> i32, n: i32) -> i32 { f(f(n)) }', code: 'println!("{}", again(double_it, {=n}));' },
    leave: { top: 'fn size(n: i32) -> i32 {\n    if n > 10 {\n        return 1;\n    }\n    if n > 5 {\n        return 2;\n    }\n    return 3;\n}', code: 'println!("{}", size({=a}) + size({=b}));' },
    shared: { top: 'fn fix(xs: &mut Vec<i32>) { xs[0] = {=k}; }', code: 'let mut nums = vec![{=a}, {=b}];\nfix(&mut nums);\nprintln!("{}", nums[0] + nums[1]);' },
    end: { top: 'fn up_to(n: i32) -> i32 {\n    if n == 0 {\n        return 1;\n    }\n    n + up_to(n - 1)\n}', code: 'println!("{}", up_to({=n}));', line: 3, fix: '        return 0;', why: 'The last call adds a 1 that belongs to nobody. The sum of no numbers is 0.' },
    'same-name': { top: 'fn twice(x: i32) -> i32 { x * 2 }', code: 'let x = {=x};\nprintln!("{}", twice({=a}) + x);' },
    counters: { top: 'fn make() -> impl FnMut() -> i32 {\n    let mut count = 0;\n    move || {\n        count += {=k};\n        count\n    }\n}', code: 'let mut a = make();\nlet mut b = make();\na();\na();\nprintln!("{} {}", a(), b());' },
  },
}
export default pack
