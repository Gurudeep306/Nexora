import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Grids in Go: an array of arrays in one block, or a slice of slices. Outputs are recorded from real runs. */

/** A whole program around the lines of main. */
export const main = (body: string) => `package main\n\nimport "fmt"\n\nfunc main() {\n${body}}\n`

/** Reads "rows cols" and the grid. */
export const read = prog`
	var rows, cols int
	fmt.Scan(&rows, &cols)
	g := make([][]int, rows)
	for r := range g {
		g[r] = make([]int, cols)
		for c := range g[r] {
			fmt.Scan(&g[r][c])
		}
	}
`

const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-grid-cell': prog`
g := [][]int{{1, 2, 3, 4},    // @start
	{5, 6, 7, 8},
	{9, 10, 11, 12}}
fmt.Println(g[r][c])          // @row,item
// the next line                 @after
`,
    'pl-grid-line': prog`
g := [2][3]int{{7, 2, 9},     // @start,row
	{4, 8, 1}}
fmt.Println(g[r][c])          // @where,item
// a [][]int keeps each row apart
`,
    'pl-grid-walk': prog`
sum := 0                          // @byRowStart
for r := 0; r < rows; r++ {
	for c := 0; c < cols; c++ {
		sum += g[r][c]            // @byRow
	}
}
sum = 0                           // @byColStart
for c := 0; c < cols; c++ {
	for r := 0; r < rows; r++ {
		sum += g[r][c]            // @byCol
	}
}
fmt.Println(sum)                  // @after
`,
  },
  syntax: {
    cells: [
      'g := ',
      ['[][]int', 'a slice whose items are slices of numbers'],
      '{\n    ',
      ['{1, 2, 3}', 'row 0'],
      ',\n    ',
      ['{4, 5, 6}', 'row 1'],
      ',\n}\nfmt.Println(',
      ['g[1]', 'first the row: 4, 5, 6'],
      ['[2]', 'then the place in that row: 6'],
      ')\nfmt.Println(',
      ['len(g)', 'how many rows: 2'],
      ', ',
      ['len(g[0])', 'how many places in row 0: 3'],
      ')',
    ],
    flat: [
      ['p', 'the position in the one long slice'],
      ' := ',
      ['r*cols', 'skip r full rows'],
      ' + ',
      ['c', 'then c more'],
      '\nrow := ',
      ['p / cols', 'how many full rows fit before p'],
      '\ncolumn := ',
      ['p % cols', 'what is left over'],
    ],
    walk: [
      ['for _, row := range g {', 'outside: one row after the other'],
      '\n    ',
      ['for _, x := range row {', 'inside: every item of this row'],
      '\n        fmt.Print(x, " ")\n    }\n    ',
      ['fmt.Println()', 'the row is over: start a new line'],
      '\n}',
    ],
  },
  bridge: {
    cells: {
      code: 'g := [][]int{{1, 2, 3}, {4, 5, 6}}\nfmt.Println(g[1][2])',
      rows: {
        read: { code: 'g[1][2]', look: 'g[1][2]' },
        zeros: { code: 'var g [3][4]int', look: 'var', note: 'When the size is known. Otherwise make each row in a loop.' },
        rows: { code: 'len(g)', look: 'len' },
        cols: { code: 'len(g[0])', look: 'len' },
      },
    },
    flat: {
      code: 'p := r*cols + c\nfmt.Println(line[p])',
      rows: {
        block: { code: '[2][3]int', look: '[2][3]' },
        apart: { code: '[][]int', look: '[][]' },
        back: { code: 'p / cols', look: '/', means: 'whole' },
      },
    },
    walk: {
      code: 'for _, row := range g {\n    for _, x := range row {\n        fmt.Println(x)\n    }\n}',
      rows: {
        each: { code: 'for _, row := range g', look: 'range' },
        item: { code: 'for _, x := range row', look: 'range' },
        down: { code: 'for _, row := range g … row[0]', look: 'row[0]' },
        diagonal: { code: 'g[i][i]', look: 'g[i][i]' },
      },
    },
  },
  labs: {
    table: {
      code: main(prog`
	var g [3][4]int
	for r := 0; r < 3; r++ {
		for c := 0; c < 4; c++ {
			g[r][c] = (r + 1) * (c + 1)
		}
		fmt.Println(g[r])
	}
	fmt.Println("g[2][1] is", g[2][1])
`),
      out: '[1 2 3 4]\n[2 4 6 8]\n[3 6 9 12]\ng[2][1] is 6\n',
    },
    jagged: {
      code: main(prog`
	g := [][]rune{}
	for r := 0; r < 4; r++ {
		row := []rune{}
		for c := 0; c <= r; c++ {
			row = append(row, '#')
		}
		g = append(g, row)
	}
	places := 0
	for _, row := range g {
		fmt.Println(string(row))
		places += len(row)
	}
	fmt.Println(places)
`),
      out: '#\n##\n###\n####\n10\n',
    },
    flat: {
      code: main(prog`
	line := []int{1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12}
	cols := 4
	r, c := 2, 1
	p := r*cols + c
	fmt.Println("position", p)
	fmt.Println("item", line[p])
`),
      out: 'position 9\nitem 10\n',
    },
    diagonal: {
      code: main(prog`
	g := [3][3]int{{1, 2, 3}, {4, 5, 6}, {7, 8, 9}}
	sum := 0
	for i := 0; i < 3; i++ {
		sum += g[i][i]
	}
	fmt.Println(sum)
`),
      out: '15\n',
    },
  },
  breaks: {
    'first-grid': {
      code: main(prog`
	g := make([][]int, 2)
	g[0][0] = 7
	fmt.Println(g)
`),
      line: [6, 7],
      kind: 'runtime',
      shows: 'panic: runtime error: index out of range [0] with length 0\n\ngoroutine 1 [running]:\nmain.main()\n\tmain.go:7\nexit status 2\n',
      match: 'index out of range [0] with length 0',
      why: '`make` gave you two rows, and both are empty. Every row needs its own `make`.',
      fix: main(prog`
	g := make([][]int, 2)
	for r := range g {
		g[r] = make([]int, 3)
	}
	g[0][0] = 7
	fmt.Println(g)
`),
      out: '[[7 0 0] [0 0 0]]\n',
    },
    'wrong-width': {
      code: main(prog`
	line := []int{1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12}
	rows := 3 // 3 rows of 4
	r, c := 2, 1
	fmt.Println(line[r*rows+c])
`),
      line: 9,
      kind: 'wrong',
      shows: '8\n',
      why: 'To skip a row you skip its **width**: the number of columns. `r*rows` skips only 3 each time.',
      fix: main(prog`
	line := []int{1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12}
	cols := 4 // 3 rows of 4
	r, c := 2, 1
	fmt.Println(line[r*cols+c])
`),
      out: '10\n',
    },
    'wrong-end': {
      code: main(prog`
	g := [][]int{{1, 2, 3}, {4, 5, 6}}
	sum := 0
	for r := 0; r < len(g); r++ {
		for c := 0; c < len(g); c++ {
			sum += g[r][c]
		}
	}
	fmt.Println(sum)
`),
      line: 9,
      kind: 'wrong',
      shows: '12\n',
      why: '`len(g)` is the number of rows, 2. The columns need `len(g[r])`, so column 2 was never seen.',
      fix: main(prog`
	g := [][]int{{1, 2, 3}, {4, 5, 6}}
	sum := 0
	for r := 0; r < len(g); r++ {
		for c := 0; c < len(g[r]); c++ {
			sum += g[r][c]
		}
	}
	fmt.Println(sum)
`),
      out: '21\n',
    },
  },
  arrange: {
    'row-sums': {
      before: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tg := [][]int{{1, 2, 3}, {4, 5, 6}}\n\tfor _, row := range g {',
      lines: ['\t\ttotal := {{0|row[0]}}', '\t\tfor _, x := range {{row|g}} {', '\t\t\ttotal += x', '\t\t}', '\t\tfmt.Println(total)'],
      after: '\t}\n}',
      out: '6\n15\n',
    },
    back: {
      before: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tcols := 3',
      lines: ['\tfor p := 0; p < 6; p++ {', '\t\tr := p {{/ cols|% cols}}', '\t\tc := p {{% cols|/ cols}}', '\t\tfmt.Println(r, c)'],
      after: '\t}\n}',
      free: [[1, 2]],
      out: '0 0\n0 1\n0 2\n1 0\n1 1\n1 2\n',
    },
    turned: {
      before: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tg := [][]int{{1, 2, 3}, {4, 5, 6}}',
      lines: ['\tfor c := 0; c < {{3|2}}; c++ {', '\t\tfor r := 0; r < {{2|1}}; r++ {', '\t\t\tfmt.Println({{g[r][c]|g[0][c]}})'],
      after: '\t\t}\n\t}\n}',
      out: '1\n4\n2\n5\n3\n6\n',
    },
  },
  makes: {
    'col-sums': { idiom: '`for _, row := range g { total += row[c] }` needs no row number.', starter: main(`${read}\n\t// your code here\n`) },
    reshape: { idiom: '`slices.Chunk(xs, width)` hands out the rows one by one.', starter: main('\tvar width int\n\tfmt.Scan(&width)\n\txs := []int{}\n\tfor x := 0; ; {\n\t\tif _, err := fmt.Scan(&x); err != nil {\n\t\t\tbreak\n\t\t}\n\t\txs = append(xs, x)\n\t}\n\n\t// your code here\n') },
    peak: { idiom: '`for r, row := range g` gives the number and the row together.', starter: main(`${read}\n\t// your code here\n`) },
  },
  questions: {
    'gr-mem-lies': { code: 'var g [2][3]int', answer: 0, miss: ['', 'The rows follow each other without a gap.', 'Row 0 comes first, then row 1. The columns are cut up.'], explain: 'Six numbers side by side, row after row. With `[][]int`, each row lies on its own.' },
  },
}
export default pack
