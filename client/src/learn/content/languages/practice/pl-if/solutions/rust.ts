import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  pump: prog`
fn main() {
    // This part reads level.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let level: i32 = text.trim().parse().unwrap();

    if level < 20 {
        println!("pump on");
    } else if level > 90 {
        println!("pump off");
    } else {
        println!("wait");
    }
}
`,
  month: prog`
fn main() {
    // This part reads month.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let month: i32 = text.trim().parse().unwrap();

    if month < 1 || month > 12 {
        println!("no such month");
    } else if month == 2 {
        println!("28");
    } else if month == 4 || month == 6 || month == 9 || month == 11 {
        println!("30");
    } else {
        println!("31");
    }
}
`,
  'last-bus': prog`
fn main() {
    // This part reads hour and minute.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let hour: i32 = parts.next().unwrap().parse().unwrap();
    let minute: i32 = parts.next().unwrap().parse().unwrap();

    let left = 21 * 60 + 30 - (hour * 60 + minute);
    if left > 0 {
        println!("{}", left);
    } else if left == 0 {
        println!("now");
    } else {
        println!("gone");
    }
}
`,
  'ride-home': prog`
fn main() {
    // This part reads km.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let km: i32 = text.trim().parse().unwrap();

    let auto_price = 25 * km;
    let mut taxi = 50;
    if km > 4 {
        taxi += 12 * (km - 4);
    }
    if auto_price < taxi {
        println!("auto {}", auto_price);
    } else if taxi < auto_price {
        println!("taxi {}", taxi);
    } else {
        println!("same {}", taxi);
    }
}
`,
}
export default solutions
