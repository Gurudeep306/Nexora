import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'digits-back': prog`
fn main() {
    // This part reads n.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut n: i32 = text.trim().parse().unwrap();

    println!("{}", n % 10);
    n = n / 10;
    while n > 0 {
        println!("{}", n % 10);
        n = n / 10;
    }
}
`,
  rain: prog`
fn main() {
    // This part reads rain.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let rain: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();

    let mut total = 0;
    let mut wet = 0;
    for &mm in &rain {
        total += mm;
        if mm > 0 {
            wet += 1;
        }
    }
    println!("{} {}", total, wet);
}
`,
  over: prog`
fn main() {
    // This part reads balls.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let balls: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();

    let mut runs = 0;
    let mut wickets = 0;
    for &ball in &balls {
        if ball == -1 {
            wickets += 1;
        } else {
            runs += ball;
        }
    }
    println!("{}/{}", runs, wickets);
}
`,
  'runner-up': prog`
fn main() {
    // This part reads scores.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let scores: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();

    let mut highest = scores[0];
    for &score in &scores {
        if score > highest {
            highest = score;
        }
    }
    let mut second = 0;
    let mut found = false;
    for &score in &scores {
        if score < highest && (!found || score > second) {
            second = score;
            found = true;
        }
    }
    if found {
        println!("{}", second);
    } else {
        println!("none");
    }
}
`,
}
export default solutions
