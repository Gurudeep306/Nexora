import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  again: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let words: Vec<&str> = text.split_whitespace().collect();

    let mut answered = false;
    for word in words {
        match word.parse::<i32>() {
            Ok(tickets) => {
                println!("{tickets} tickets");
                answered = true;
                break;
            }
            Err(_) => println!("again"),
        }
    }
    if !answered {
        println!("nobody answered");
    }
}
`,
  seat: prog`
fn book(taken: &mut [bool; 6], seat: i32) -> Result<(), String> {
    if seat < 1 || seat > 5 {
        return Err("no such seat".to_string());
    }
    let place = seat as usize;
    if taken[place] {
        return Err("already taken".to_string());
    }
    taken[place] = true;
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
  clock: prog`
fn to_int(text: &str) -> Result<i32, String> {
    text.parse().map_err(|_| "not a number".to_string())
}

fn minutes(text: &str) -> Result<i32, String> {
    let Some((before, after)) = text.split_once(':') else {
        return Err("no colon".to_string());
    };
    let h = to_int(before)?;
    let m = to_int(after)?;
    if h < 0 || h > 23 || m < 0 || m > 59 {
        return Err("not on the clock".to_string());
    }
    Ok(h * 60 + m)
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
  group: prog`
// what is left after the whole group, or a reason
fn pay(have: i32, words: &[&str]) -> Result<i32, String> {
    let mut left = have;
    for word in words {
        let amount: i32 = word.parse().map_err(|_| "not a number".to_string())?;
        if amount > left {
            return Err("not enough".to_string());
        }
        left -= amount;
    }
    Ok(left)
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut money = 100;
    for line in text.lines() {
        let words: Vec<&str> = line.split(' ').collect();
        match pay(money, &words) {
            Ok(left) => {
                money = left;
                println!("{money}");
            }
            Err(_) => println!("refused"),
        }
    }
}
`,
}
export default solutions
