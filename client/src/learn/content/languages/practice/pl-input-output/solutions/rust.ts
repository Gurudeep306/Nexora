import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'price-tag': prog`
fn main() {
    let mut item = String::new();
    std::io::stdin().read_line(&mut item).unwrap();

    let mut price = String::new();
    std::io::stdin().read_line(&mut price).unwrap();
    println!("{} costs {} rupees", item.trim(), price.trim());
}
`,
  date: prog`
fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let parts: Vec<&str> = line.split_whitespace().collect();
    println!("{}/{}/{}", parts[0], parts[1], parts[2]);
}
`,
  plates: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();

    let mut lines = text.lines();
    let dish = lines.next().unwrap();
    let numbers: Vec<f64> = lines.next().unwrap().split_whitespace().map(|word| word.parse().unwrap()).collect();
    println!("{}: {:.2}", dish, numbers[0] * numbers[1]);
}
`,
  tickets: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let lines: Vec<&str> = text.lines().collect();
    let numbers: Vec<i32> = lines[0].split_whitespace().map(|word| word.parse().unwrap()).collect();
    println!("{}", lines[1]);
    println!("Total:{:7}", numbers[0] * numbers[1]);
}
`,
}
export default solutions
