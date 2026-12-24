import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  pool: prog`
fn main() {
    // This part reads hour.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let hour: i32 = text.trim().parse().unwrap();

    let open = (hour >= 6 && hour < 10) || (hour >= 16 && hour < 20);
    println!("{}", if open { "yes" } else { "no" });
}
`,
  ride: prog`
fn main() {
    // This part reads height, age and parent.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let height: i32 = parts.next().unwrap().parse().unwrap();
    let age: i32 = parts.next().unwrap().parse().unwrap();
    let parent: i32 = parts.next().unwrap().parse().unwrap();

    let may = (height >= 120 || parent == 1) && age >= 4;
    println!("{}", if may { "yes" } else { "no" });
}
`,
  sweets: prog`
fn main() {
    // This part reads sweets and children.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let sweets: i32 = parts.next().unwrap().parse().unwrap();
    let children: i32 = parts.next().unwrap().parse().unwrap();

    let fair = children > 0 && sweets % children == 0;
    println!("{}", if fair { "yes" } else { "no" });
}
`,
  meetings: prog`
fn main() {
    // This part reads start1, end1, start2 and end2.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let start1: i32 = parts.next().unwrap().parse().unwrap();
    let end1: i32 = parts.next().unwrap().parse().unwrap();
    let start2: i32 = parts.next().unwrap().parse().unwrap();
    let end2: i32 = parts.next().unwrap().parse().unwrap();

    let overlap = start1 < end2 && start2 < end1;
    println!("{}", if overlap { "yes" } else { "no" });
}
`,
}
export default solutions
