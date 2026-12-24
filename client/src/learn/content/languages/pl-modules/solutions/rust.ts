import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  bulk: prog`
use std::io::read_to_string;

// ---- prices ----
mod prices {
    pub fn total(price: i32, quantity: i32) -> i32 {
        let amount = price * quantity;
        if quantity >= 5 { amount - 10 } else { amount }
    }
}

// ---- main ----
fn main() {
    let text = read_to_string(std::io::stdin()).unwrap();
    let n: Vec<i32> = text.split_whitespace().map(|w| w.parse().unwrap()).collect();
    println!("{}", prices::total(n[0], n[1]));
}
`,
  wallet: prog`
use std::io::read_to_string;

// ---- the module ----
mod wallet {
    pub fn take(balance: &mut i32, amount: i32) -> i32 {
        if amount > *balance {
            return -1;
        }
        *balance -= amount;
        *balance
    }
}

// ---- main ----
fn main() {
    let mut balance = 100;
    let text = read_to_string(std::io::stdin()).unwrap();
    for word in text.split_whitespace() {
        println!("{}", wallet::take(&mut balance, word.parse().unwrap()));
    }
}
`,
  once: prog`
use std::collections::HashSet;
use std::io::read_to_string;

fn main() {
    let text = read_to_string(std::io::stdin()).unwrap();
    let mut loaded = HashSet::new();
    for name in text.split_whitespace() {
        if loaded.insert(name) {        // true when it was not there yet
            println!("load {name}");
        } else {
            println!("keep {name}");
        }
    }
}
`,
  pairs: prog`
use std::io::read_to_string;

fn main() {
    let text = read_to_string(std::io::stdin()).unwrap();
    let words: Vec<&str> = text.split_whitespace().collect();
    let pairs: Vec<(&str, &str)> = words.chunks(2).map(|w| (w[0], w[1])).collect();

    let circle = pairs.iter().any(|&(user, used)| pairs.contains(&(used, user)));
    println!("{}", if circle { "circle" } else { "fine" });
}
`,
}
export default solutions
