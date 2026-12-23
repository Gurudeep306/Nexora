import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'rust',
  starter: prog`
fn main() {
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut words = input.split_whitespace();
    let n: usize = words.next().unwrap().parse().unwrap();
    for _ in 0..n {
        let _name = words.next().unwrap();
        let _kilos: i32 = words.next().unwrap().parse().unwrap();
    }

    println!("Total: 0 kg");
    println!("Parcels:");
}
`,
  idioms: {
    load: '`Parcel { name, kilos }`: a field with the same name as a variable is written once.',
    heaviest: 'Handing back `&Parcel` lends the parcel. It stays in the list, and nothing is copied.',
    scans: '`#[derive(PartialEq)]` lets two states be compared with `==`.',
    tomorrow: '`p.name.clone()` makes a second text. Without it, the name would have to leave the old list.',
    rises: '`days.windows(2)` gives each day together with the next one.',
    credit: 'With a `HashMap` you would need a second list for the order. It has none.',
  },
  tasks: {
    rises: { starter: prog`
fn show(numbers: &[i32]) {
    let words: Vec<String> = numbers.iter().map(|x| x.to_string()).collect();
    println!("{}", words.join(" "));
}

fn main() {
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    let days: Vec<i32> = input.split_whitespace().map(|w| w.parse().unwrap()).collect();

    show(&days);
}
` },
    credit: { starter: prog`
fn main() {
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    for line in input.lines().skip(1) {
        let mut words = line.split_whitespace();
        let name = words.next().unwrap();
        let amount: i32 = words.next().unwrap().parse().unwrap();
        println!("{name} {amount}");
    }
}
` },
  },
  questions: {
    names: { code: 'let mut a = vec![{=p}, {=q}];\nlet mut c = a.clone();\nlet b = &mut a;\nb[1] = {=k};\nc[0] = 50;\nprintln!("{}", a[0] + a[1]);' },
    turn: { top: 'struct Room { w: i32, h: i32 }\n\nfn turn(r: &Room) -> Room {\n    Room { w: r.h, h: r.w }\n}', code: 'let r = Room { w: {=w}, h: {=h} };\nprintln!("{} {}", turn(&r).w, r.w);' },
    order: { top: 'fn count(n: i32) {\n    if n == 0 {\n        return;\n    }\n    count(n - 1);\n    print!("{n} ");\n}', code: 'count({=n});' },
    bigger: { top: 'struct Room { w: i32, h: i32 }\n\nfn bigger(a: Room, b: Room) -> Room {\n    if b.w * b.h > a.w * a.w { b } else { a }\n}', code: 'let r = bigger(Room { w: {=aw}, h: {=ah} }, Room { w: {=bw}, h: {=bh} });\nprintln!("{} {}", r.w, r.h);', line: 4, fix: '    if b.w * b.h > a.w * a.h { b } else { a }', why: 'For the second room it takes width times height, for the first width times width.' },
    kept: { code: 'let mut kept = Vec::new();\nfor i in 1..={=n} {\n    kept.push(i);\n    if kept.len() > {=k} {\n        kept.remove(0);\n    }\n}\nfor x in &kept {\n    print!("{x} ");\n}' },
    light: { top: '#[allow(dead_code)]\nenum Light { Red, Green, Yellow }\n\nfn seconds(light: Light) -> i32 {\n    match light {\n        Light::Red => {=r},\n        Light::Green => {=g},\n        _ => {=y},\n    }\n}', code: 'let mut total = 0;\nfor light in [Light::Red, Light::Yellow, Light::Red] {\n    total += seconds(light);\n}\nprintln!("{total}");' },
    untouched: { code: 'let mut a = vec![{=p}, 1];\nlet b = &mut a;\nb[0] = 99;\nprintln!("{}", a[0]);', line: 2, fix: 'let mut b = a.clone();', why: '`&mut a` only borrows the list, so `b[0]` is `a[0]`. A copy needs `a.clone()`.' },
    good: { top: 'struct Student { name: String, mark: i32 }', code: 'let students = [("Asha", 80), ("Ravi", 74), ("Meena", 91)]\n    .map(|(name, mark)| Student { name: name.to_string(), mark });\nfor s in &students {\n    if s.mark > {=m} {\n        print!("{} ", s.name);\n    }\n}' },
    blocks: { top: 'fn make(n: i32) -> Vec<i32> {\n    vec![n, n]\n}', code: 'let mut s = make({=a});\nlet t = make({=a});\ns[0] = {=k};\nprintln!("{}", s[0] + t[0]);' },
    again: { top: '#[derive(Clone)]\nstruct Student { mark: i32 }', code: 'let s = Student { mark: {=m} };\nlet mut t = s.clone();\nt.mark = {=k};\nprintln!("{}", s.mark);', forms: [{ out: '82', wrong: { '95': '`clone` makes a second record. The 95 goes into `t` only.', '177': 'Nothing is added. The 95 takes the place of the 82 in `t`.' }, why: '`t` is a second record with fields of its own. `s` keeps its 82.' }, { out: '60', wrong: { '75': '`clone` makes a second record. The 75 goes into `t` only.', '135': 'Nothing is added. The 75 takes the place of the 60 in `t`.' }, why: '`t` is a second record with fields of its own. `s` keeps its 60.' }] },
  },
}
export default pack
