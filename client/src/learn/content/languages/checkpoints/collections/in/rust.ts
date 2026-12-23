import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'rust',
  starter: prog`
fn main() {
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut words = input.split_whitespace();
    let n: i32 = words.next().unwrap().parse().unwrap();

    for _ in 0..n {
        let item = words.next().unwrap();
        let pieces: i32 = words.next().unwrap().parse().unwrap();
        let price: i32 = words.next().unwrap().parse().unwrap();
        println!("{item} {pieces} {price}");
    }
}
`,
  idioms: {
    sum: 'Work out `money` once per sale. The next steps need it too.',
    biggest: 'Keep the money and the name side by side, and change both in one `if`.',
    items: '`*sold.entry(item).or_insert(0) += money` starts a new item at 0 and adds in one line.',
    top: '`sort_by` leaves equal ones in their order. `take(3)` stops after three.',
    seats: '`row.contains(&".".repeat(k))` asks the whole question at once.',
    both: 'A `BTreeSet` keeps every thing once, and in order.',
  },
  tasks: {
    seats: { starter: prog`
fn main() {
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut words = input.split_whitespace();
    let rows: usize = words.next().unwrap().parse().unwrap();
    let k: usize = words.next().unwrap().parse().unwrap();
    let hall: Vec<&str> = words.collect();

    println!("{rows} {k} {hall:?}");
}
` },
    both: { starter: prog`
fn main() {
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut lines = input.lines();
    let first: Vec<&str> = lines.next().unwrap().split_whitespace().collect();
    let second: Vec<&str> = lines.next().unwrap().split_whitespace().collect();

    println!("{first:?} {second:?}");
}
` },
  },
  questions: {
    places: { code: 'let mut xs = [{=a}, {=b}, {=c}, {=d}];\nxs[1] = xs[2];\nprintln!("{}", xs[1] + xs[3]);' },
    fields: { code: 'let line = "{=s}";\nlet pieces: Vec<&str> = line.split(\',\').collect();\nprintln!("{}", pieces.len());' },
    all: { code: 'let xs = [{=a}, {=b}, {=c}];\nlet mut total = 0;\nfor i in 1..xs.len() {\n    total += xs[i];\n}\nprintln!("{total}");', line: 3, fix: 'for i in 0..xs.len() {', why: 'The first number is at place 0. Starting at 1 leaves it out.' },
    column: { code: 'let grid = [[1, 2, 3], [4, 5, 6]];\nlet mut total = 0;\nfor row in grid {\n    total += row[{=c}];\n}\nprintln!("{total}");' },
    letters: { code: 'let mut count = HashMap::new();\nfor ch in "{=w}".chars() {\n    *count.entry(ch).or_insert(0) += 1;\n}\nprintln!("{} {}", count[&\'{=x}\'], count.len());' },
    cheaper: { code: 'let mut total = 0;\nfor p in [{=a}, {=b}, {=c}] {\n    if p < 100 {\n        continue;\n    }\n    total += p - 10;\n}\nprintln!("{total}");' },
    tea: { code: 'let sales = [("tea", {=a}), ("pen", {=b}), ("tea", {=c})];\nlet mut sold = HashMap::new();\nfor (item, pieces) in sales {\n    *sold.entry(item).or_insert(0) = pieces;\n}\nprintln!("{}", sold["tea"]);', line: 4, fix: '    *sold.entry(item).or_insert(0) += pieces;', why: 'The second tea replaces the first one. The new pieces have to be added to the old.' },
    around: { code: 'let word = "{=w}";\nlet mut out = String::new();\nfor ch in word.chars() {\n    out.insert(0, ch);\n}\nprintln!("{out}");' },
    marks: { code: 'let mut marks = [{=a}, {=b}, {=c}];\nmarks.sort_by(|a, b| a.cmp(b));\nprintln!("{} {} {}", marks[0], marks[1], marks[2]);', line: 2, fix: 'marks.sort_by(|a, b| b.cmp(a));', why: '`a.cmp(b)` puts the smaller one first. Turned around, the larger one comes first.' },
    different: { code: 'let mut seen = HashSet::new();\nfor x in [{=a}, {=b}, {=c}, {=d}, {=e}] {\n    seen.insert(x);\n}\nprintln!("{}", seen.len());' },
  },
}
export default pack
