import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  edge: prog`
fn main() {
    // This part reads the grid g.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut lines = text.lines().map(|line| line.split_whitespace().map(|word| word.parse().unwrap()).collect::<Vec<i32>>());
    let size = lines.next().unwrap();
    let (rows, cols) = (size[0] as usize, size[1] as usize);
    let g: Vec<Vec<i32>> = lines.collect();

    let mut flowers = 0;
    for r in 0..rows {
        for c in 0..cols {
            if r == 0 || r == rows - 1 || c == 0 || c == cols - 1 {
                flowers += g[r][c];
            }
        }
    }
    println!("{flowers}");
}
`,
  snake: prog`
fn main() {
    // This part reads rows and cols.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut words = text.split_whitespace();
    let rows: i32 = words.next().unwrap().parse().unwrap();
    let cols: i32 = words.next().unwrap().parse().unwrap();

    for r in 0..rows {
        for c in 0..cols {
            let house = if r % 2 == 0 {
                r * cols + c + 1
            } else {
                r * cols + (cols - c)
            };
            print!("{house} ");
        }
        println!();
    }
}
`,
  around: prog`
fn main() {
    // This part reads your seat, row and col, and the grid room.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut lines = text.lines().map(|line| line.split_whitespace().map(|word| word.parse().unwrap()).collect::<Vec<i32>>());
    let seat = lines.next().unwrap();
    let (row, col) = (seat[0] as usize, seat[1] as usize);
    let size = lines.next().unwrap();
    let (rows, cols) = (size[0] as usize, size[1] as usize);
    let room: Vec<Vec<i32>> = lines.collect();

    let mut taken = 0;
    for r in 0..rows {
        for c in 0..cols {
            let near = r + 1 >= row && r <= row + 1 && c + 1 >= col && c <= col + 1;
            let own = r == row && c == col;
            if near && !own {
                taken += room[r][c];
            }
        }
    }
    println!("{taken}");
}
`,
  photo: prog`
fn main() {
    // This part reads the grid g.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut lines = text.lines().map(|line| line.split_whitespace().map(|word| word.parse().unwrap()).collect::<Vec<i32>>());
    let size = lines.next().unwrap();
    let (rows, cols) = (size[0] as usize, size[1] as usize);
    let g: Vec<Vec<i32>> = lines.collect();

    for c in 0..cols {
        for r in (0..rows).rev() {
            print!("{} ", g[r][c]);
        }
        println!();
    }
}
`,
}
export default solutions
