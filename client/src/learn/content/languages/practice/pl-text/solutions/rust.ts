import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  initials: prog`
fn main() {
    // This part reads first and last.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let first = parts.next().unwrap();
    let last = parts.next().unwrap();

    println!("{}. {}.", &first[0..1], &last[0..1]);
}
`,
  seat: prog`
fn main() {
    // This part reads row and seat.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let row: u8 = parts.next().unwrap().parse().unwrap();
    let seat: u8 = parts.next().unwrap().parse().unwrap();

    let letter = (b'A' + row - 1) as char;
    println!("{}{}", letter, seat);
}
`,
  'check-digit': prog`
fn main() {
    // This part reads code.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let code = text.trim();

    let digits = code.as_bytes();
    let sum = (digits[0] - b'0') + (digits[1] - b'0') + (digits[2] - b'0');
    println!("{}", sum % 10);
}
`,
  hidden: prog`
fn main() {
    // This part reads code.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let code = text.trim();

    let n = code.len();
    println!("{}***{}", &code[..2], &code[n - 2..]);
}
`,
}
export default solutions
