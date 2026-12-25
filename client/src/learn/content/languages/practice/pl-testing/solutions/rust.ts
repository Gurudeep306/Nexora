import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'catch-them': prog`
fn price(version: i32, age: i32) -> i32 {
    let low = match version {
        2 => age <= 12 || age >= 60,
        3 => age < 12 || age > 60,
        4 => age < 11 || age >= 60,
        5 => age < 12 || age >= 59,
        _ => age < 12 || age >= 60,
    };
    if low { 10 } else { 20 }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let v: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();
    let version = v[0];

    // each test: an age, and the price it should be
    let tests = [
        (5, 10), (30, 20), (75, 10),
        (11, 10), (12, 20), (59, 20), (60, 10),
    ];

    let mut caught = false;
    for (age, want) in tests {
        if price(version, age) != want {
            caught = true;
        }
    }
    println!("{}", if caught { "caught" } else { "all tests pass" });
}
`,
  close: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let numbers: Vec<f64> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();
    for pair in numbers.chunks(2) {
        let (want, got) = (pair[0], pair[1]);
        let mut apart = want - got;
        if apart < 0.0 {
            apart = -apart;
        }
        println!("{}", if apart < 0.01 { "ok" } else { "FAIL" });
    }
}
`,
  'should-fail': prog`
fn share(sweets: i32, children: i32) -> Result<i32, String> {
    if children == 0 {
        return Err("no children".to_string());
    }
    Ok(sweets / children)
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    for line in text.lines() {
        let parts: Vec<&str> = line.split(' ').collect();
        let sweets: i32 = parts[0].parse().unwrap();
        let children: i32 = parts[1].parse().unwrap();
        let want = parts[2];
        let passed = match share(sweets, children) {
            Ok(each) => want == each.to_string(),
            Err(_) => want == "error",
        };
        println!("{}", if passed { "ok" } else { "FAIL" });
    }
}
`,
  culprit: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let v: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();
    let (n, secret) = (v[0], v[1]);

    // This part plays the test. The culprit is secret: use only works().
    let mut asked = 0;
    let mut works = |i: i32| {
        asked += 1;
        i < secret
    };

    let mut from = 1;
    let mut to = n;
    while from < to {
        let middle = (from + to) / 2;
        if works(middle) {
            from = middle + 1;
        } else {
            to = middle;
        }
    }
    let culprit = from;

    if asked > 10 {
        println!("too many tests");
    } else {
        println!("{culprit}");
    }
}
`,
}
export default solutions
