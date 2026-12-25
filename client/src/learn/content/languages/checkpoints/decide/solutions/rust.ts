import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const again = prog`
fn main() {
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    let numbers: Vec<i32> = input.lines().map(|line| line.parse().unwrap()).collect();
    let secret = numbers[0];

    let mut used = 0;
    let mut found = false;
    while !found {
        used += 1;
        let guess = numbers[used];
        if guess > secret {
            println!("{guess}: too high");
        } else if guess < secret {
            println!("{guess}: too low");
        } else {
            println!("{guess}: correct");
            found = true;
        }
    }
}
`
const seven = swap(
  again,
  ['while !found', 'while !found && used < 7'],
  ['found = true;\n        }\n    }\n', `found = true;
        }
    }

    if found {
        let word = if used == 1 { "try" } else { "tries" };
        println!("You got it in {used} {word}!");
    } else {
        println!("Out of tries. It was {secret}.");
    }
`],
)

const solutions: PackSolutions = {
  answer: prog`
fn main() {
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    let numbers: Vec<i32> = input.lines().map(|line| line.parse().unwrap()).collect();
    let secret = numbers[0];
    let guess = numbers[1];

    if guess > secret {
        println!("{guess}: too high");
    } else if guess < secret {
        println!("{guess}: too low");
    } else {
        println!("{guess}: correct");
    }
}
`,
  again,
  seven,
  close: swap(
    seven,
    ['println!("{guess}: too high")', 'print!("{guess}: too high ")'],
    ['println!("{guess}: too low")', 'print!("{guess}: too low ")'],
    ['println!("{guess}: correct")', 'print!("{guess}: correct")'],
    ['found = true;\n        }\n', `found = true;
        }

        let away = (guess - secret).abs();
        for _ in 0..away.min(20) {
            print!("*");
        }
        println!();
`],
  ),
  parking: prog`
fn main() {
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut lines = input.lines().skip(1);
    let hours: Vec<i32> = lines.next().unwrap().split_whitespace().map(|w| w.parse().unwrap()).collect();

    let mut total = 0;
    for h in hours {
        let mut price = 30;
        if h > 2 {
            price += (h - 2) * 10;
        }
        if price > 100 {
            price = 100;
        }
        total += price;
    }
    println!("{total}");
}
`,
  board: prog`
fn main() {
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    let n: i32 = input.trim().parse().unwrap();

    for row in 0..n {
        for col in 0..n {
            if (row + col) % 2 == 0 {
                print!("#");
            } else {
                print!(".");
            }
        }
        println!();
    }
}
`,
}
export default solutions
