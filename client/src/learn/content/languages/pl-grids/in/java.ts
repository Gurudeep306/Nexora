import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Grids in Java: an array of row arrays. Outputs are recorded from real runs. */

/** A whole program around the lines of main. */
export const main = (body: string, use = '') => `${use && `import ${use};\n\n`}public class Main {\n    public static void main(String[] args) {\n${body}    }\n}\n`

/** Reads "rows cols" and the grid. */
export const read = prog`
        Scanner in = new Scanner(System.in);
        int rows = in.nextInt(), cols = in.nextInt();
        int[][] g = new int[rows][cols];
        for (int[] row : g)
            for (int c = 0; c < cols; c++) row[c] = in.nextInt();
`

const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-grid-cell': prog`
int[][] g = {{1, 2, 3, 4},      // @start
             {5, 6, 7, 8},
             {9, 10, 11, 12}};
System.out.println(g[r][c]);    // @row,item
// the next line                   @after
`,
    'pl-grid-line': prog`
int[][] g = {{7, 2, 9},         // @start,row
             {4, 8, 1}};
System.out.println(g[r][c]);    // @where,item
`,
    'pl-grid-walk': prog`
int sum = 0;                          // @byRowStart
for (int r = 0; r < rows; r++) {
    for (int c = 0; c < cols; c++)
        sum += g[r][c];               // @byRow
}
sum = 0;                              // @byColStart
for (int c = 0; c < cols; c++) {
    for (int r = 0; r < rows; r++)
        sum += g[r][c];               // @byCol
}
System.out.println(sum);              // @after
`,
  },
  syntax: {
    cells: [
      ['int[][]', 'an array whose items are arrays of numbers'],
      ' g = {\n    ',
      ['{1, 2, 3}', 'row 0: an array of its own'],
      ',\n    ',
      ['{4, 5, 6}', 'row 1'],
      '\n};\nSystem.out.println(',
      ['g[1]', 'first the row: 4, 5, 6'],
      ['[2]', 'then the place in that row: 6'],
      ');\nint rows = ',
      ['g.length', 'how many rows: 2'],
      ', cols = ',
      ['g[0].length', 'how many places in row 0: 3'],
      ';',
    ],
    flat: [
      'int ',
      ['p', 'the position in the one long array'],
      ' = ',
      ['r * cols', 'skip r full rows'],
      ' + ',
      ['c', 'then c more'],
      ';\nint row = ',
      ['p / cols', 'how many full rows fit before p'],
      ';\nint column = ',
      ['p % cols', 'what is left over'],
      ';',
    ],
    walk: [
      ['for (int[] row : g) {', 'outside: one row after the other'],
      '\n    ',
      ['for (int x : row) {', 'inside: every item of this row'],
      '\n        System.out.print(x + " ");\n    }\n    ',
      ['System.out.println();', 'the row is over: start a new line'],
      '\n}',
    ],
  },
  bridge: {
    cells: {
      code: 'int[][] g = {{1, 2, 3}, {4, 5, 6}};\nSystem.out.println(g[1][2]);',
      rows: {
        read: { code: 'g[1][2]', look: 'g[1][2]' },
        zeros: { code: 'new int[3][4]', look: 'new' },
        rows: { code: 'g.length', look: '.length' },
        cols: { code: 'g[0].length', look: '.length' },
      },
    },
    flat: {
      code: 'int p = r * cols + c;\nSystem.out.println(line[p]);',
      rows: {
        block: { none: true, instead: 'Keep one `int[]` and do the sum yourself.' },
        apart: { code: 'int[2][3]', look: '[2][3]', note: 'It looks like C, but g holds arrows to two separate rows.' },
        back: { code: 'p / cols', look: '/', means: 'whole' },
      },
    },
    walk: {
      code: 'for (int[] row : g) {\n    for (int x : row) {\n        System.out.println(x);\n    }\n}',
      rows: {
        each: { code: 'for (int[] row : g)', look: ':' },
        item: { code: 'for (int x : row)', look: ':' },
        down: { code: 'for (int[] row : g) … row[0]', look: 'row[0]' },
        diagonal: { code: 'g[i][i]', look: 'g[i][i]' },
      },
    },
  },
  labs: {
    table: {
      code: main(prog`
        int[][] g = new int[3][4];
        for (int r = 0; r < 3; r++) {
            for (int c = 0; c < 4; c++) {
                g[r][c] = (r + 1) * (c + 1);
                System.out.print(g[r][c] + " ");
            }
            System.out.println();
        }
        System.out.println("g[2][1] is " + g[2][1]);
`),
      out: '1 2 3 4 \n2 4 6 8 \n3 6 9 12 \ng[2][1] is 6\n',
    },
    jagged: {
      code: main(prog`
        char[][] g = new char[4][];         // four rows, not made yet
        int places = 0;
        for (int r = 0; r < 4; r++) {
            g[r] = new char[r + 1];         // row r has r + 1 places
            for (int c = 0; c < g[r].length; c++) {
                g[r][c] = '#';
            }
            System.out.println(g[r]);
            places += g[r].length;
        }
        System.out.println(places);
`),
      out: '#\n##\n###\n####\n10\n',
    },
    flat: {
      code: main(prog`
        int[] line = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12};
        int cols = 4;
        int r = 2, c = 1;
        int p = r * cols + c;
        System.out.println("position " + p);
        System.out.println("item " + line[p]);
`),
      out: 'position 9\nitem 10\n',
    },
    diagonal: {
      code: main(prog`
        int[][] g = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
        int sum = 0;
        for (int i = 0; i < 3; i++) {
            sum += g[i][i];
        }
        System.out.println(sum);
`),
      out: '15\n',
    },
  },
  breaks: {
    'first-grid': {
      code: main(prog`
        int[][] g = new int[2][];
        g[0][0] = 7;
        System.out.println(g[0][0]);
`),
      line: 3,
      kind: 'runtime',
      shows: 'Exception in thread "main" java.lang.NullPointerException: Cannot store to int array because "<local1>[0]" is null\n\tat Main.main(Main.java:4)\n',
      match: 'NullPointerException',
      why: '`new int[2][]` makes places for two rows, but no rows. Each place holds null until you put a row in it.',
      fix: main(prog`
        int[][] g = new int[2][3];
        g[0][0] = 7;
        System.out.println(g[0][0]);
`),
      out: '7\n',
    },
    'wrong-width': {
      code: main(prog`
        int[] line = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12};
        int rows = 3;                // 3 rows of 4
        int r = 2, c = 1;
        System.out.println(line[r * rows + c]);
`),
      line: 6,
      kind: 'wrong',
      shows: '8\n',
      why: 'To skip a row you skip its **width**: the number of columns. `r * rows` skips only 3 each time.',
      fix: main(prog`
        int[] line = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12};
        int cols = 4;                // 3 rows of 4
        int r = 2, c = 1;
        System.out.println(line[r * cols + c]);
`),
      out: '10\n',
    },
    'wrong-end': {
      code: main(prog`
        int[][] g = {{1, 2, 3}, {4, 5, 6}};
        int sum = 0;
        for (int r = 0; r < g.length; r++) {
            for (int c = 0; c < g.length; c++) {
                sum += g[r][c];
            }
        }
        System.out.println(sum);
`),
      line: 6,
      kind: 'wrong',
      shows: '12\n',
      why: '`g.length` is the number of rows, 2. The columns need `g[r].length`, so column 2 was never seen.',
      fix: main(prog`
        int[][] g = {{1, 2, 3}, {4, 5, 6}};
        int sum = 0;
        for (int r = 0; r < g.length; r++) {
            for (int c = 0; c < g[r].length; c++) {
                sum += g[r][c];
            }
        }
        System.out.println(sum);
`),
      out: '21\n',
    },
  },
  arrange: {
    'row-sums': {
      before: 'public class Main {\n    public static void main(String[] args) {\n        int[][] g = {{1, 2, 3}, {4, 5, 6}};\n        for (int[] row : g) {',
      lines: ['            int total = {{0|row[0]}};', '            for (int x : {{row|g}}) {', '                total += x;', '            }', '            System.out.println(total);'],
      after: '        }\n    }\n}',
      out: '6\n15\n',
    },
    back: {
      before: 'public class Main {\n    public static void main(String[] args) {\n        int cols = 3;',
      lines: ['        for (int p = 0; p < 6; p++) {', '            int r = p {{/ cols|% cols}};', '            int c = p {{% cols|/ cols}};', '            System.out.println(r + " " + c);'],
      after: '        }\n    }\n}',
      free: [[1, 2]],
      out: '0 0\n0 1\n0 2\n1 0\n1 1\n1 2\n',
    },
    turned: {
      before: 'public class Main {\n    public static void main(String[] args) {\n        int[][] g = {{1, 2, 3}, {4, 5, 6}};',
      lines: ['        for (int c = 0; c < {{3|2}}; c++) {', '            for (int r = 0; r < {{2|1}}; r++) {', '                System.out.println({{g[r][c]|g[0][c]}});'],
      after: '            }\n        }\n    }\n}',
      out: '1\n4\n2\n5\n3\n6\n',
    },
  },
  makes: {
    'col-sums': { idiom: 'With a big grid, walk row by row and keep an `int[]` with one total for each column.', starter: main(`${read}\n        // your code here\n`, 'java.util.Scanner') },
    reshape: { idiom: 'A `StringJoiner(" ")` collects a row and leaves no space at its end.', starter: main('        Scanner in = new Scanner(System.in);\n        int width = in.nextInt();\n        List<Integer> xs = new ArrayList<>();\n        while (in.hasNextInt()) xs.add(in.nextInt());\n\n        // your code here: xs.get(i) reads one number\n', 'java.util.ArrayList;\nimport java.util.List;\nimport java.util.Scanner') },
    peak: { idiom: 'In a method of its own, hand both numbers back as a small `record`.', starter: main(`${read}\n        // your code here\n`, 'java.util.Scanner') },
  },
  questions: {
    'gr-mem-lies': { code: 'int[][] g = new int[2][3];', explain: '`new int[2][3]` makes g and two rows, three objects in all. g holds an arrow to each row.' },
  },
}
export default pack
