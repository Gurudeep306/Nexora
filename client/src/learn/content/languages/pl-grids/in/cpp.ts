import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Grids in C++: a vector of vectors, or std::array of std::array. Outputs are recorded from real runs. */

/** A whole program around the lines of main. */
export const main = (body: string) => `#include <iostream>\n#include <vector>\n\nint main() {\n${body}}\n`

/** Reads "rows cols" and the grid. */
export const read = prog`
    int rows, cols;
    std::cin >> rows >> cols;
    std::vector<std::vector<int>> g(rows, std::vector<int>(cols));
    for (auto& row : g)
        for (int& x : row) std::cin >> x;
`

const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-grid-cell': prog`
std::vector<std::vector<int>> g =
    {{1, 2, 3, 4},                 // @start
     {5, 6, 7, 8},
     {9, 10, 11, 12}};
std::cout << g[r][c] << "\n";      // @row,item
// the next line                      @after
`,
    'pl-grid-line': prog`
int g[2][3] = {{7, 2, 9},          // @start,row
               {4, 8, 1}};
std::cout << g[r][c] << "\n";      // @where,item
// a vector of vectors: rows apart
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
std::cout << sum << "\n";             // @after
`,
  },
  syntax: {
    cells: [
      ['std::vector<', 'a list of rows'],
      ['std::vector<int>', 'each row is a list of numbers'],
      '> g = {\n    ',
      ['{1, 2, 3}', 'row 0'],
      ',\n    ',
      ['{4, 5, 6}', 'row 1'],
      '\n};\nstd::cout << ',
      ['g[1]', 'first the row: 4, 5, 6'],
      ['[2]', 'then the place in that row: 6'],
      ';\nstd::cout << ',
      ['g.size()', 'how many rows: 2'],
      ' << ',
      ['g[0].size()', 'how many places in row 0: 3'],
      ';',
    ],
    flat: [
      'int ',
      ['p', 'the position in the one long list'],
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
      'for (',
      ['const auto& row', 'the row itself: the & saves a copy'],
      ' : g) {\n    ',
      ['for (int x : row) {', 'inside: every item of this row'],
      '\n        std::cout << x << " ";\n    }\n    ',
      ['std::cout << "\\n";', 'the row is over: start a new line'],
      '\n}',
    ],
  },
  bridge: {
    cells: {
      code: 'std::vector<std::vector<int>> g = {{1, 2, 3}, {4, 5, 6}};\nstd::cout << g[1][2];',
      rows: {
        read: { code: 'g[1][2]', look: 'g[1][2]' },
        zeros: { code: 'std::vector<std::vector<int>> g(3, std::vector<int>(4));', look: 'vector', note: 'Three copies of a row with four zeros. Real copies, not shared.' },
        rows: { code: 'g.size()', look: '.size' },
        cols: { code: 'g[0].size()', look: '.size' },
      },
    },
    flat: {
      code: 'int p = r * cols + c;\nstd::cout << line[p];',
      rows: {
        block: { code: 'int g[2][3];', look: '[2][3]', note: 'Or `std::array` in `std::array`.' },
        apart: { code: 'vector<vector<int>>', look: 'vector', note: 'Each row is a block of its own.' },
        back: { code: 'p / cols', look: '/', means: 'whole' },
      },
    },
    walk: {
      code: 'for (const auto& row : g) {\n    for (int x : row) {\n        std::cout << x;\n    }\n}',
      rows: {
        each: { code: 'for (const auto& row : g)', look: ':&' },
        item: { code: 'for (int x : row)', look: ':' },
        down: { code: 'for (…& row : g) row[0]', look: 'row[0]' },
        diagonal: { code: 'g[i][i]', look: 'g[i][i]' },
      },
    },
  },
  labs: {
    table: {
      code: main(prog`
    std::vector<std::vector<int>> g(3, std::vector<int>(4));
    for (int r = 0; r < 3; r++) {
        for (int c = 0; c < 4; c++) {
            g[r][c] = (r + 1) * (c + 1);
            std::cout << g[r][c] << " ";
        }
        std::cout << "\n";
    }
    std::cout << "g[2][1] is " << g[2][1] << "\n";
`),
      out: '1 2 3 4 \n2 4 6 8 \n3 6 9 12 \ng[2][1] is 6\n',
    },
    jagged: {
      code: main(prog`
    std::vector<std::vector<char>> g;
    for (int r = 0; r < 4; r++) {
        g.push_back(std::vector<char>(r + 1, '#'));
    }
    int places = 0;
    for (const auto& row : g) {
        for (char x : row) std::cout << x;
        std::cout << "\n";
        places += row.size();
    }
    std::cout << places << "\n";
`),
      out: '#\n##\n###\n####\n10\n',
    },
    flat: {
      code: main(prog`
    std::vector<int> line = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12};
    int cols = 4;
    int r = 2, c = 1;
    int p = r * cols + c;
    std::cout << "position " << p << "\n";
    std::cout << "item " << line[p] << "\n";
`),
      out: 'position 9\nitem 10\n',
    },
    diagonal: {
      code: main(prog`
    std::vector<std::vector<int>> g = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
    int sum = 0;
    for (int i = 0; i < 3; i++) {
        sum += g[i][i];
    }
    std::cout << sum << "\n";
`),
      out: '15\n',
    },
  },
  breaks: {
    'first-grid': {
      code: main(prog`
    std::vector<std::vector<int>> g(2);   // two rows
    g.at(0).at(0) = 7;
    std::cout << g.at(0).at(0) << "\n";
`),
      line: 5,
      kind: 'runtime',
      shows: "terminate called after throwing an instance of 'std::out_of_range'\n  what():  vector::_M_range_check: __n (which is 0) >= this->size() (which is 0)\n",
      match: 'which is 0) >= this->size()',
      why: 'There are two rows, and both are empty. With `g[0][0]` nobody would check, and you would write into memory that is not yours.',
      fix: main(prog`
    std::vector<std::vector<int>> g(2, std::vector<int>(3));   // two rows of three
    g.at(0).at(0) = 7;
    std::cout << g.at(0).at(0) << "\n";
`),
      out: '7\n',
    },
    'wrong-width': {
      code: main(prog`
    std::vector<int> line = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12};
    int rows = 3;                    // 3 rows of 4
    int r = 2, c = 1;
    std::cout << line[r * rows + c] << "\n";
`),
      line: 8,
      kind: 'wrong',
      shows: '8\n',
      why: 'To skip a row you skip its **width**: the number of columns. `r * rows` skips only 3 each time.',
      fix: main(prog`
    std::vector<int> line = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12};
    int cols = 4;                    // 3 rows of 4
    int r = 2, c = 1;
    std::cout << line[r * cols + c] << "\n";
`),
      out: '10\n',
    },
    'wrong-end': {
      code: main(prog`
    std::vector<std::vector<int>> g = {{1, 2, 3}, {4, 5, 6}};
    int sum = 0;
    for (std::size_t r = 0; r < g.size(); r++) {
        for (std::size_t c = 0; c < g.size(); c++) {
            sum += g[r][c];
        }
    }
    std::cout << sum << "\n";
`),
      line: 8,
      kind: 'wrong',
      shows: '12\n',
      why: '`g.size()` is the number of rows, 2. The columns need `g[r].size()`, so column 2 was never seen.',
      fix: main(prog`
    std::vector<std::vector<int>> g = {{1, 2, 3}, {4, 5, 6}};
    int sum = 0;
    for (std::size_t r = 0; r < g.size(); r++) {
        for (std::size_t c = 0; c < g[r].size(); c++) {
            sum += g[r][c];
        }
    }
    std::cout << sum << "\n";
`),
      out: '21\n',
    },
  },
  arrange: {
    'row-sums': {
      before: '#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<std::vector<int>> g = {{1, 2, 3}, {4, 5, 6}};\n    for (const auto& row : g) {',
      lines: ['        int total = {{0|row[0]}};', '        for (int x : {{row|g}}) {', '            total += x;', '        }', '        std::cout << total << "\\n";'],
      after: '    }\n}',
      out: '6\n15\n',
    },
    back: {
      before: '#include <iostream>\n\nint main() {\n    int cols = 3;',
      lines: ['    for (int p = 0; p < 6; p++) {', '        int r = p {{/ cols|% cols}};', '        int c = p {{% cols|/ cols}};', '        std::cout << r << " " << c << "\\n";'],
      after: '    }\n}',
      free: [[1, 2]],
      out: '0 0\n0 1\n0 2\n1 0\n1 1\n1 2\n',
    },
    turned: {
      before: '#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<std::vector<int>> g = {{1, 2, 3}, {4, 5, 6}};',
      lines: ['    for (int c = 0; c < {{3|2}}; c++) {', '        for (int r = 0; r < {{2|1}}; r++) {', '            std::cout << {{g[r][c]|g[0][c]}} << "\\n";'],
      after: '        }\n    }\n}',
      out: '1\n4\n2\n5\n3\n6\n',
    },
  },
  makes: {
    'col-sums': { idiom: 'With a big grid, walk row by row and keep a vector of totals, one for each column.', starter: main(`${read}\n    // your code here\n`) },
    reshape: { idiom: 'C++23 adds `std::views::chunk(width)`, which cuts a list into rows.', starter: main('    int width;\n    std::cin >> width;\n    std::vector<int> xs;\n    for (int x; std::cin >> x; ) xs.push_back(x);\n\n    // your code here\n') },
    peak: { idiom: 'Keep the position, not the value: the best height is always `g[br][bc]`.', starter: main(`${read}\n    // your code here\n`) },
  },
  questions: {
    'gr-mem-lies': { code: 'int g[2][3];', answer: 0, miss: ['', 'The rows follow each other without a gap.', 'Row 0 comes first, then row 1. The columns are cut up.'], explain: 'Six numbers side by side, row after row. With `vector<vector<int>>`, each row is a block of its own.' },
  },
}
export default pack
