import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  spread: prog`
fn spread(v: &[i32]) -> i32 {
    let mut low = v[0];
    let mut high = v[0];
    for x in v {
        if *x < low {
            low = *x;
        }
        if *x > high {
            high = *x;
        }
    }
    high - low
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let v: Vec<i32> = text
        .split_whitespace()
        .map(|w| w.parse().unwrap())
        .collect();
    println!("{} {v:?}", spread(&v));
}
`,
  grace: prog`
fn grace(marks: &mut [i32]) {
    for x in marks.iter_mut() {
        if *x >= 30 && *x < 35 {
            *x = 35;
        }
    }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut marks: Vec<i32> = text
        .split_whitespace()
        .map(|w| w.parse().unwrap())
        .collect();
    grace(&mut marks);
    println!("{marks:?}");
}
`,
  longest: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut v: Vec<String> = text.split_whitespace().map(String::from).collect();
    let mut best = 0;
    for i in 1..v.len() {
        if v[i].len() > v[best].len() {
            best = i;
        }
    }
    let word = v[best].clone();
    v.push(word);
    println!("{v:?}");
}
`,
  pay: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut rows = text.lines().map(|line| {
        line.split_whitespace()
            .map(|w| w.parse().unwrap())
            .collect::<Vec<i32>>()
    });
    let mut money = rows.next().unwrap();
    for row in rows {
        let (from, to, amount) = (row[0] as usize, row[1] as usize, row[2]);
        if money[from] >= amount {
            money[from] -= amount;
            money[to] += amount;
        }
    }
    println!("{money:?}");
}
`,
  clear: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut v: Vec<String> = text.split_whitespace().map(String::from).collect();
    let first = v[0].clone();
    let count = v.len();
    v.clear();
    println!("{first} was first of {count}, now {}", v.len());
}
`,
}
export default solutions
