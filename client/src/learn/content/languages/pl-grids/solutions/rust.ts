import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'
import { IO, main, read } from '../in/rust'

const solutions: PackSolutions = {
  'col-sums': main(
    read +
      prog`
    for c in 0..cols {
        let mut total = 0;
        for r in 0..rows {
            total += g[r][c];
        }
        println!("{total}");
    }
`,
    IO,
  ),
  reshape: main(
    prog`
    let mut text = String::new();
    io::stdin().read_to_string(&mut text).unwrap();
    let mut xs: Vec<usize> = text.split_whitespace().map(|w| w.parse().unwrap()).collect();
    let width = xs.remove(0);
    for (i, x) in xs.iter().enumerate() {
        print!("{x} ");
        if (i + 1) % width == 0 {
            println!();
        }
    }
`,
    IO,
  ),
  peak: main(
    read +
      prog`
    let (mut br, mut bc) = (0, 0);
    for r in 0..rows {
        for c in 0..cols {
            if g[r][c] > g[br][bc] {
                br = r;
                bc = c;
            }
        }
    }
    println!("{br} {bc}");
`,
    IO,
  ),
}
export default solutions
