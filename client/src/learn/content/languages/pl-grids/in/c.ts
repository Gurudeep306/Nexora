import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Grids in C: an array of arrays in one block. Outputs are recorded from real runs. */

/** A whole program around the lines of main. */
export const main = (body: string) => `#include <stdio.h>\n\nint main(void) {\n${body}    return 0;\n}\n`

/** Reads "rows cols" and the grid. */
export const read = prog`
    int rows, cols, g[20][20];
    if (scanf("%d %d", &rows, &cols) != 2) return 1;
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++)
            if (scanf("%d", &g[r][c]) != 1) return 1;
`

const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-grid-cell': prog`
int g[3][4] = {{1, 2, 3, 4},   // @start
               {5, 6, 7, 8},
               {9, 10, 11, 12}};
printf("%d\n", g[r][c]);       // @row,item
// the next line                  @after
`,
    'pl-grid-line': prog`
int g[2][3] = {{7, 2, 9},      // @start,row
               {4, 8, 1}};
printf("%d\n", g[r][c]);       // @where,item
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
printf("%d\n", sum);                  // @after
`,
  },
  syntax: {
    cells: [
      'int g',
      ['[2]', 'two rows'],
      ['[3]', 'of three places each'],
      ' = {\n    ',
      ['{1, 2, 3}', 'row 0'],
      ',\n    ',
      ['{4, 5, 6}', 'row 1'],
      '\n};\nprintf("%d\\n", ',
      ['g[1]', 'first the row: 4, 5, 6'],
      ['[2]', 'then the place in that row: 6'],
      ');',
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
      ['for (int r = 0; r < rows; r++) {', 'outside: one row after the other'],
      '\n    ',
      ['for (int c = 0; c < cols; c++) {', 'inside: every column of this row'],
      '\n        printf("%d ", g[r][c]);\n    }\n    ',
      ['printf("\\n");', 'the row is over: start a new line'],
      '\n}',
    ],
  },
  bridge: {
    cells: {
      code: 'int g[2][3] = {{1, 2, 3}, {4, 5, 6}};\nprintf("%d\\n", g[1][2]);',
      rows: {
        read: { code: 'g[1][2]', look: 'g[1][2]' },
        zeros: { code: 'int g[3][4] = {0};', look: '{0}' },
        rows: { code: 'sizeof g / sizeof g[0]', look: 'sizeof', note: 'Most programs keep `rows` in a variable.' },
        cols: { code: 'sizeof g[0] / sizeof g[0][0]', look: 'sizeof', note: 'Or keep `cols` in a variable.' },
      },
    },
    flat: {
      code: 'int p = r * cols + c;\nprintf("%d\\n", line[p]);',
      rows: {
        block: { code: 'int g[2][3];', look: '[2][3]' },
        apart: { code: 'int *g[2];', look: 'pointers', note: 'Two pointers. You make each row with `malloc`.' },
        back: { code: 'p / cols', look: '/', means: 'whole' },
      },
    },
    walk: {
      code: 'for (int r = 0; r < rows; r++) {\n    for (int c = 0; c < cols; c++) {\n        printf("%d\\n", g[r][c]);\n    }\n}',
      rows: {
        each: { code: 'for (int r = 0; r < rows; r++)', look: 'count' },
        item: { code: 'for (int c = 0; c < cols; c++)', look: 'count' },
        down: { code: 'for (r …) g[r][0]', look: 'g[r][0]' },
        diagonal: { code: 'g[i][i]', look: 'g[i][i]' },
      },
    },
  },
  labs: {
    table: {
      code: main(prog`
    int g[3][4];
    for (int r = 0; r < 3; r++) {
        for (int c = 0; c < 4; c++) {
            g[r][c] = (r + 1) * (c + 1);
            printf("%d ", g[r][c]);
        }
        printf("\n");
    }
    printf("g[2][1] is %d\n", g[2][1]);
`),
      out: '1 2 3 4 \n2 4 6 8 \n3 6 9 12 \ng[2][1] is 6\n',
    },
    jagged: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    char *g[4];                      // four pointers, one for each row
    int places = 0;
    for (int r = 0; r < 4; r++) {
        g[r] = malloc(r + 1);        // row r has r + 1 places
        if (g[r] == NULL) return 1;
        for (int c = 0; c <= r; c++) {
            g[r][c] = '#';
            printf("%c", g[r][c]);
            places++;
        }
        printf("\n");
    }
    printf("%d\n", places);
    for (int r = 0; r < 4; r++) free(g[r]);
    return 0;
}
`,
      out: '#\n##\n###\n####\n10\n',
    },
    flat: {
      code: main(prog`
    int line[] = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12};
    int cols = 4;
    int r = 2, c = 1;
    int p = r * cols + c;
    printf("position %d\n", p);
    printf("item %d\n", line[p]);
`),
      out: 'position 9\nitem 10\n',
    },
    diagonal: {
      code: main(prog`
    int g[3][3] = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
    int sum = 0;
    for (int i = 0; i < 3; i++) {
        sum += g[i][i];
    }
    printf("%d\n", sum);
`),
      out: '15\n',
    },
  },
  breaks: {
    corner: {
      code: main(prog`
    int g[2][2] = {{0, 0}, {0, 0}};
    int row = 0, column = 1;
    g[column][row] = 7;              // top right
    printf("%d %d\n", g[0][0], g[0][1]);
    printf("%d %d\n", g[1][0], g[1][1]);
`),
      line: 6,
      kind: 'wrong',
      shows: '0 0\n7 0\n',
      why: 'The 7 is bottom left, not top right. The row comes first. In a grid that isn’t square, this mistake can leave the array, and C won’t tell you.',
      fix: main(prog`
    int g[2][2] = {{0, 0}, {0, 0}};
    int row = 0, column = 1;
    g[row][column] = 7;              // top right
    printf("%d %d\n", g[0][0], g[0][1]);
    printf("%d %d\n", g[1][0], g[1][1]);
`),
      out: '0 7\n0 0\n',
    },
    'wrong-width': {
      code: main(prog`
    int line[] = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12};
    int rows = 3;                    // 3 rows of 4
    int r = 2, c = 1;
    printf("%d\n", line[r * rows + c]);
`),
      line: 7,
      kind: 'wrong',
      shows: '8\n',
      why: 'To skip a row you skip its **width**: the number of columns. `r * rows` skips only 3 each time.',
      fix: main(prog`
    int line[] = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12};
    int cols = 4;                    // 3 rows of 4
    int r = 2, c = 1;
    printf("%d\n", line[r * cols + c]);
`),
      out: '10\n',
    },
    'wrong-end': {
      code: main(prog`
    int g[2][3] = {{1, 2, 3}, {4, 5, 6}};
    int rows = 2;
    int sum = 0;
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < rows; c++) {
            sum += g[r][c];
        }
    }
    printf("%d\n", sum);
`),
      line: 8,
      kind: 'wrong',
      shows: '12\n',
      why: 'The inner loop stops at the number of rows, 2. There are 3 columns, so column 2 was never seen.',
      fix: main(prog`
    int g[2][3] = {{1, 2, 3}, {4, 5, 6}};
    int rows = 2, cols = 3;
    int sum = 0;
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            sum += g[r][c];
        }
    }
    printf("%d\n", sum);
`),
      out: '21\n',
    },
  },
  arrange: {
    'row-sums': {
      before: '#include <stdio.h>\n\nint main(void) {\n    int g[2][3] = {{1, 2, 3}, {4, 5, 6}};\n    for (int r = 0; r < 2; r++) {',
      lines: ['        int total = {{0|g[r][0]}};', '        for (int c = 0; c < {{3|2}}; c++) {', '            total += g[r][c];', '        }', '        printf("%d\\n", total);'],
      after: '    }\n    return 0;\n}',
      out: '6\n15\n',
    },
    back: {
      before: '#include <stdio.h>\n\nint main(void) {\n    int cols = 3;',
      lines: ['    for (int p = 0; p < 6; p++) {', '        int r = p {{/ cols|% cols}};', '        int c = p {{% cols|/ cols}};', '        printf("%d %d\\n", r, c);'],
      after: '    }\n    return 0;\n}',
      free: [[1, 2]],
      out: '0 0\n0 1\n0 2\n1 0\n1 1\n1 2\n',
    },
    turned: {
      before: '#include <stdio.h>\n\nint main(void) {\n    int g[2][3] = {{1, 2, 3}, {4, 5, 6}};',
      lines: ['    for (int c = 0; c < {{3|2}}; c++) {', '        for (int r = 0; r < {{2|1}}; r++) {', '            printf("%d\\n", {{g[r][c]|g[0][c]}});'],
      after: '        }\n    }\n    return 0;\n}',
      out: '1\n4\n2\n5\n3\n6\n',
    },
  },
  makes: {
    'col-sums': { idiom: 'With a big grid, walk row by row and keep one total for each column. Memory likes that.', starter: main(`${read}\n    // your code here\n`) },
    reshape: { idiom: 'Many choose the sign in one go: `printf("%d%c", x, last ? \'\\n\' : \' \')`.', starter: main('    int width;\n    if (scanf("%d", &width) != 1) return 1;\n    int xs[100];\n    int n = 0;\n    while (n < 100 && scanf("%d", &xs[n]) == 1) n++;\n\n    // xs holds n numbers: your code here\n') },
    peak: { idiom: 'Keep the position, not the value. From the position you can always look up the value.', starter: main(`${read}\n    // your code here\n`) },
  },
  questions: {
    'gr-mem-lies': { code: 'int g[2][3];', answer: 0, miss: ['', 'The rows follow each other without a gap.', 'Row 0 comes first, then row 1. The columns are cut up.'], explain: 'Six numbers side by side, row after row. A grid made of pointers, `int *g[2]`, would be apart.' },
  },
}
export default pack
