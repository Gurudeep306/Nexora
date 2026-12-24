import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  rounds: prog`
fn rounds(n: i32) -> i32 {
    if n <= 1 {
        return 0;
    }
    1 + rounds((n + 1) / 2)
}

fn main() {
    // This part reads n.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let n: i32 = text.trim().parse().unwrap();

    println!("{}", rounds(n));
}
`,
  brackets: prog`
fn draw(n: i32) {
    if n == 0 {
        return;
    }
    print!("(");
    draw(n - 1);
    print!(")");
}

fn main() {
    // This part reads n.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let n: i32 = text.trim().parse().unwrap();

    draw(n);
    println!();
}
`,
  mirror: prog`
fn same(word: &[u8]) -> bool {
    if word.len() <= 1 {
        return true;
    }
    let last = word.len() - 1;
    word[0] == word[last] && same(&word[1..last])
}

fn main() {
    // This part reads word.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let word = text.trim();

    println!("{}", if same(word.as_bytes()) { "yes" } else { "no" });
}
`,
  'exact-change': prog`
fn can_pay(notes: &[i32], i: usize, price: i32) -> bool {
    if price == 0 {
        return true;
    }
    if i == notes.len() || price < 0 {
        return false;
    }
    can_pay(notes, i + 1, price - notes[i]) || can_pay(notes, i + 1, price)
}

fn main() {
    // This part reads price and notes.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let price: i32 = parts.next().unwrap().parse().unwrap();
    let notes: Vec<i32> = parts.map(|word| word.parse().unwrap()).collect();

    let paid = can_pay(&notes, 0, price);
    println!("{}", if paid { "yes" } else { "no" });
}
`,
}
export default solutions
