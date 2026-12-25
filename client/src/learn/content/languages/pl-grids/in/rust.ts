import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Grids in Rust: an array of arrays in one block, or a Vec of Vecs. Outputs are recorded from real runs. */

/** A whole program around the lines of main. */
export const main = (body: string, use = '') => `${use && `use ${use};\n\n`}fn main() {\n${body}}\n`
export const IO = 'std::io::{self, Read}'

/** Reads "rows cols" and the grid. */
export const read = prog`
    let mut text = String::new();
    io::stdin().read_to_string(&mut text).unwrap();
    let mut lines = text.lines().map(|line| line.split_whitespace().map(|w| w.parse().unwrap()).collect::<Vec<i32>>());
    let size = lines.next().unwrap();
    let (rows, cols) = (size[0] as usize, size[1] as usize);
    let g: Vec<Vec<i32>> = lines.collect();
`

const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-grid-cell': prog`
let g = [[1, 2, 3, 4],         // @start
         [5, 6, 7, 8],
         [9, 10, 11, 12]];
println!("{}", g[r][c]);       // @row,item
// the next line                  @after
`,
    'pl-grid-line': prog`
let g = [[7, 2, 9],            // @start,row
         [4, 8, 1]];
println!("{}", g[r][c]);       // @where,item
// Vec<Vec<i32>>: rows apart
`,
    'pl-grid-walk': prog`
let mut sum = 0;               // @byRowStart
for r in 0..rows {
    for c in 0..cols {
        sum += g[r][c];        // @byRow
    }
}
sum = 0;                       // @byColStart
for c in 0..cols {
    for r in 0..rows {
        sum += g[r][c];        // @byCol
    }
}
println!("{sum}");             // @after
`,
  },
  syntax: {
    cells: [
      'let g = [\n    ',
      ['[1, 2, 3]', 'row 0'],
      ',\n    ',
      ['[4, 5, 6]', 'row 1: it must be just as long'],
      ',\n];\nprintln!("{}", ',
      ['g[1]', 'first the row: 4, 5, 6'],
      ['[2]', 'then the place in that row: 6'],
      ');\nprintln!("{} {}", ',
      ['g.len()', 'how many rows: 2'],
      ', ',
      ['g[0].len()', 'how many places in row 0: 3'],
      ');',
    ],
    flat: [
      'let ',
      ['p', 'the position in the one long list'],
      ' = ',
      ['r * cols', 'skip r full rows'],
      ' + ',
      ['c', 'then c more'],
      ';\nlet row = ',
      ['p / cols', 'how many full rows fit before p'],
      ';\nlet column = ',
      ['p % cols', 'what is left over'],
      ';',
    ],
    walk: [
      'for row in ',
      ['&g', 'only look at g, so it is still yours later'],
      ' {\n    ',
      ['for x in row {', 'inside: every item of this row'],
      '\n        print!("{x} ");\n    }\n    ',
      ['println!();', 'the row is over: start a new line'],
      '\n}',
    ],
  },
  bridge: {
    cells: {
      code: 'let g = [[1, 2, 3], [4, 5, 6]];\nprintln!("{}", g[1][2]);',
      rows: {
        read: { code: 'g[1][2]', look: 'g[1][2]' },
        zeros: { code: 'vec![vec![0; 4]; 3]', look: 'vec!', note: 'Inside out: 4 zeros, 3 times. For a fixed size, `[[0; 4]; 3]`.' },
        rows: { code: 'g.len()', look: '.len()' },
        cols: { code: 'g[0].len()', look: '.len()' },
      },
    },
    flat: {
      code: 'let p = r * cols + c;\nprintln!("{}", line[p]);',
      rows: {
        block: { code: '[[i32; 3]; 2]', look: '[[;];]', note: 'Two rows of three: the inner size is the width.' },
        apart: { code: 'Vec<Vec<i32>>', look: 'Vec' },
        back: { code: 'p / cols', look: '/', means: 'whole' },
      },
    },
    walk: {
      code: 'for row in &g {\n    for x in row {\n        println!("{x}");\n    }\n}',
      rows: {
        each: { code: 'for row in &g', look: 'in&' },
        item: { code: 'for x in row', look: 'in' },
        down: { code: 'for row in &g … row[0]', look: 'row[0]' },
        diagonal: { code: 'g[i][i]', look: 'g[i][i]' },
      },
    },
  },
  labs: {
    table: {
      code: main(prog`
    let mut g = [[0; 4]; 3];
    for r in 0..3 {
        for c in 0..4 {
            g[r][c] = (r + 1) * (c + 1);
        }
        println!("{:?}", g[r]);
    }
    println!("g[2][1] is {}", g[2][1]);
`),
      out: '[1, 2, 3, 4]\n[2, 4, 6, 8]\n[3, 6, 9, 12]\ng[2][1] is 6\n',
    },
    jagged: {
      code: main(prog`
    let mut g = Vec::new();
    for r in 0..4 {
        g.push(vec!['#'; r + 1]);
    }
    let mut places = 0;
    for row in &g {
        for x in row {
            print!("{x}");
        }
        println!();
        places += row.len();
    }
    println!("{places}");
`),
      out: '#\n##\n###\n####\n10\n',
    },
    flat: {
      code: main(prog`
    let line = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    let cols = 4;
    let (r, c) = (2, 1);
    let p = r * cols + c;
    println!("position {p}");
    println!("item {}", line[p]);
`),
      out: 'position 9\nitem 10\n',
    },
    diagonal: {
      code: main(prog`
    let g = [[1, 2, 3], [4, 5, 6], [7, 8, 9]];
    let mut sum = 0;
    for i in 0..3 {
        sum += g[i][i];
    }
    println!("{sum}");
`),
      out: '15\n',
    },
  },
  breaks: {
    'first-grid': {
      code: main(prog`
    let row = vec![0, 0, 0];
    let mut g = vec![row, row];
    g[0][0] = 7;
    println!("{g:?}");
`),
      line: 3,
      kind: 'compile',
      shows: 'error[E0382]: use of moved value: `row`\n --> main.rs:3:27\n  |\n2 |     let row = vec![0, 0, 0];\n  |         --- move occurs because `row` has type `Vec<i32>`, which does not implement the `Copy` trait\n3 |     let mut g = vec![row, row];\n  |                      ---  ^^^ value used here after move\n  |                      |\n  |                      value moved here\n',
      match: 'use of moved value: `row`',
      why: 'The first `row` moved into the grid, so there is none left for the second. In some languages both would silently share one row.',
      fix: main(prog`
    let row = vec![0, 0, 0];
    let mut g = vec![row; 2];
    g[0][0] = 7;
    println!("{g:?}");
`),
      out: '[[7, 0, 0], [0, 0, 0]]\n',
    },
    'wrong-width': {
      code: main(prog`
    let line = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    let rows = 3; // 3 rows of 4
    let (r, c) = (2, 1);
    println!("{}", line[r * rows + c]);
`),
      line: 5,
      kind: 'wrong',
      shows: '8\n',
      why: 'To skip a row you skip its **width**: the number of columns. `r * rows` skips only 3 each time.',
      fix: main(prog`
    let line = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    let cols = 4; // 3 rows of 4
    let (r, c) = (2, 1);
    println!("{}", line[r * cols + c]);
`),
      out: '10\n',
    },
    'wrong-end': {
      code: main(prog`
    let g = [[1, 2, 3], [4, 5, 6]];
    let mut sum = 0;
    for r in 0..g.len() {
        for c in 0..g.len() {
            sum += g[r][c];
        }
    }
    println!("{sum}");
`),
      line: 5,
      kind: 'wrong',
      shows: '12\n',
      why: '`g.len()` is the number of rows, 2. The columns need `g[r].len()`, so column 2 was never seen.',
      fix: main(prog`
    let g = [[1, 2, 3], [4, 5, 6]];
    let mut sum = 0;
    for r in 0..g.len() {
        for c in 0..g[r].len() {
            sum += g[r][c];
        }
    }
    println!("{sum}");
`),
      out: '21\n',
    },
  },
  arrange: {
    'row-sums': {
      before: 'fn main() {\n    let g = [[1, 2, 3], [4, 5, 6]];\n    for row in &g {',
      lines: ['        let mut total = {{0|row[0]}};', '        for x in {{row|g}} {', '            total += x;', '        }', '        println!("{total}");'],
      after: '    }\n}',
      out: '6\n15\n',
    },
    back: {
      before: 'fn main() {\n    let cols = 3;',
      lines: ['    for p in 0..6 {', '        let r = p {{/ cols|% cols}};', '        let c = p {{% cols|/ cols}};', '        println!("{r} {c}");'],
      after: '    }\n}',
      free: [[1, 2]],
      out: '0 0\n0 1\n0 2\n1 0\n1 1\n1 2\n',
    },
    turned: {
      before: 'fn main() {\n    let g = [[1, 2, 3], [4, 5, 6]];',
      lines: ['    for c in 0..{{3|2}} {', '        for r in 0..{{2|1}} {', '            println!("{}", {{g[r][c]|g[0][c]}});'],
      after: '        }\n    }\n}',
      out: '1\n4\n2\n5\n3\n6\n',
    },
  },
  makes: {
    'col-sums': { idiom: '`g.iter().map(|row| row[c]).sum::<i32>()` adds one column.', starter: main(`${read}\n    // your code here\n`, IO) },
    reshape: { idiom: '`xs.chunks(width)` hands out the rows one by one.', starter: main('    let mut text = String::new();\n    io::stdin().read_to_string(&mut text).unwrap();\n    let mut xs: Vec<usize> = text.split_whitespace().map(|w| w.parse().unwrap()).collect();\n    let width = xs.remove(0);\n\n    // your code here\n', IO) },
    peak: { idiom: '`for (r, row) in g.iter().enumerate()` gives the number and the row together.', starter: main(`${read}\n    // your code here\n`, IO) },
  },
  questions: {
    'gr-mem-lies': { code: 'let g = [[0; 3]; 2];', answer: 0, miss: ['', 'The rows follow each other without a gap.', 'Row 0 comes first, then row 1. The columns are cut up.'], explain: 'Six numbers side by side, row after row. With `Vec<Vec<i32>>`, each row lies on its own.' },
  },
}
export default pack
