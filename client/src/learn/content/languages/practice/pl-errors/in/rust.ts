import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'rust',
  tasks: {
    again: {
      starter: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let words: Vec<&str> = text.split_whitespace().collect();

    // your code here
    println!("{}", words[0].parse::<i32>().unwrap());
}
`,
      idiom: "`match` makes you say what happens in both cases, `Ok` and `Err`. You can't forget one.",
    },
    seat: {
      starter: prog`
fn book(taken: &mut [bool; 6], seat: i32) -> Result<(), String> {
    if seat > 5 {
        return Err("no such seat".to_string());
    }
    let _ = taken; // your code here: taken[seat as usize]
    Ok(())
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut taken = [false; 6]; // taken[1] to taken[5]
    for word in text.split_whitespace() {
        let seat: i32 = word.parse().unwrap();
        match book(&mut taken, seat) {
            Ok(()) => println!("booked {seat}"),
            Err(reason) => println!("{reason}"),
        }
    }
}
`,
      idiom: 'Often the reason is an enum, not a text: `enum Refusal { NoSuchSeat, Taken }`. Then the caller can use `match`.',
    },
    clock: {
      starter: prog`
fn to_int(text: &str) -> Result<i32, String> {
    text.parse().map_err(|_| "not a number".to_string())
}

fn minutes(text: &str) -> Result<i32, String> {
    to_int(text) // your code here
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    for word in text.split_whitespace() {
        match minutes(word) {
            Ok(result) => println!("{result}"),
            Err(_) => println!("no time"),
        }
    }
}
`,
      idiom: '`?` hands an error on to the caller. It is the short form of a `match` with a `return Err(…)`.',
    },
    group: {
      starter: prog`
// what is left after the whole group, or a reason
fn pay(have: i32, words: &[&str]) -> Result<i32, String> {
    let amount: i32 = words[0].parse().map_err(|_| "not a number".to_string())?;
    Ok(have - amount) // your code here
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut money = 100;
    for line in text.lines() {
        let words: Vec<&str> = line.split(' ').collect();
        money = pay(money, &words).unwrap(); // and here
        println!("{money}");
    }
}
`,
      idiom: "`pay` gets a copy of the number, so it can't touch the box. Only `Ok` brings a new amount back.",
    },
  },
}
export default pack
