import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  hills: prog`
fn main() {
    // This part reads road.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let road: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();

    let mut hills = 0;
    for i in 1..road.len() - 1 {
        if road[i] > road[i - 1] && road[i] > road[i + 1] {
            hills += 1;
        }
    }
    println!("{hills}");
}
`,
  'slot-in': prog`
fn main() {
    // This part reads child and line.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut words = text.split_whitespace();
    let child: i32 = words.next().unwrap().parse().unwrap();
    let mut line: Vec<i32> = words.map(|word| word.parse().unwrap()).collect();

    let mut at = 0;
    while at < line.len() && line[at] <= child {
        at += 1;
    }
    line.insert(at, child);
    for height in &line {
        print!("{height} ");
    }
    println!();
}
`,
  counter: prog`
fn main() {
    // This part reads digits.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut digits: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();

    let mut i = digits.len();
    while i > 0 && digits[i - 1] == 9 {
        digits[i - 1] = 0;
        i -= 1;
    }
    if i > 0 {
        digits[i - 1] += 1;
    } else {
        digits.insert(0, 1);
    }
    for digit in &digits {
        print!("{digit} ");
    }
    println!();
}
`,
  'fair-cut': prog`
fn main() {
    // This part reads pieces.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let pieces: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();

    let total: i32 = pieces.iter().sum();
    let mut left = 0;
    let mut cut = 0;
    for i in 0..pieces.len() {
        left += pieces[i];
        if left == total - left {
            cut = i + 1;
            break;
        }
    }
    if cut > 0 {
        println!("{cut}");
    } else {
        println!("none");
    }
}
`,
}
export default solutions
