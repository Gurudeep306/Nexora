import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'rust',
  tasks: {
    edge: {
      starter: prog`
fn main() {
    // This part reads the grid g.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut lines = text.lines().map(|line| line.split_whitespace().map(|word| word.parse().unwrap()).collect::<Vec<i32>>());
    let size = lines.next().unwrap();
    let (rows, cols) = (size[0] as usize, size[1] as usize);
    let g: Vec<Vec<i32>> = lines.collect();

    let flowers = 0; // your code here
    println!("{flowers}");
}
`,
      idiom: '`r + 1 == rows` is safer than `r == rows - 1`: with `usize`, `rows - 1` fails when there are no rows.',
    },
    snake: {
      starter: prog`
fn main() {
    // This part reads rows and cols.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut words = text.split_whitespace();
    let rows: i32 = words.next().unwrap().parse().unwrap();
    let cols: i32 = words.next().unwrap().parse().unwrap();

    for r in 0..rows {
        for c in 0..cols {
            let house = 0; // your code here
            print!("{house} ");
        }
        println!();
    }
}
`,
      idiom: '`if` has a value in Rust, so both cases can fill the same `let`, and nothing needs `mut`.',
    },
    around: {
      starter: prog`
fn main() {
    // This part reads your seat, row and col, and the grid room.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut lines = text.lines().map(|line| line.split_whitespace().map(|word| word.parse().unwrap()).collect::<Vec<i32>>());
    let seat = lines.next().unwrap();
    let (row, col) = (seat[0] as usize, seat[1] as usize);
    let size = lines.next().unwrap();
    let (rows, cols) = (size[0] as usize, size[1] as usize);
    let room: Vec<Vec<i32>> = lines.collect();

    let taken = 0; // your code here
    println!("{taken}");
}
`,
      idiom: '`row - 1` would fail for row 0. Walking through the whole room and asking "is it near?" avoids that.',
    },
    photo: {
      starter: prog`
fn main() {
    // This part reads the grid g.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut lines = text.lines().map(|line| line.split_whitespace().map(|word| word.parse().unwrap()).collect::<Vec<i32>>());
    let size = lines.next().unwrap();
    let (rows, cols) = (size[0] as usize, size[1] as usize);
    let g: Vec<Vec<i32>> = lines.collect();

    // your code here
}
`,
      idiom: '`(0..rows).rev()` walks backwards. There is no `r >= 0` to get wrong.',
    },
  },
}
export default pack
