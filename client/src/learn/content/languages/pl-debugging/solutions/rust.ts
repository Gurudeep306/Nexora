import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  message: prog`
struct Student {
    name: &'static str,
    mark: i32,
}

const STUDENTS: [Student; 3] = [
    Student { name: "Asha", mark: 82 },
    Student { name: "Ravi", mark: 74 },
    Student { name: "Meena", mark: 91 },
];

fn find(name: &str) -> Option<&'static Student> {
    STUDENTS.iter().find(|s| s.name == name)
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    for name in text.split_whitespace().skip(1) {
        match find(name) {
            None => println!("unknown"),
            Some(s) => println!("{}", s.mark),
        }
    }
}
`,
  repeat: prog`
fn smallest(xs: &[i32]) -> i32 {
    let mut best = xs[0];
    for &x in xs {
        if x < best {
            best = x;
        }
    }
    best
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let xs: Vec<i32> = text.split_whitespace().skip(1).map(|word| word.parse().unwrap()).collect();
    println!("{}", smallest(&xs));
}
`,
  look: prog`
fn streak(marks: &[i32]) -> i32 {
    let mut run = 0;
    let mut best = 0;
    for &m in marks {
        if m >= 40 {
            run += 1;
            if run > best {
                best = run;
            }
        } else {
            run = 0;
        }
    }
    best
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let marks: Vec<i32> = text.split_whitespace().skip(1).map(|word| word.parse().unwrap()).collect();
    println!("{}", streak(&marks));
}
`,
  halve: prog`
fn subtotal(count: i32, price: i32) -> i32 {
    count * price
}

fn discount(amount: i32) -> i32 {
    if amount >= 100 {
        return amount - amount / 10;
    }
    amount
}

fn delivery(amount: i32) -> i32 {
    if amount >= 200 {
        return amount;
    }
    amount + 20
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let v: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();
    println!("{}", delivery(discount(subtotal(v[0], v[1]))));
}
`,
  tests: prog`
fn price(age: i32) -> i32 {
    if age < 5 {
        return 0;
    }
    if age < 18 {
        return 50;
    }
    if age < 65 {
        return 100;
    }
    70
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    println!("{}", price(line.trim().parse().unwrap()));
}
`,
}
export default solutions
