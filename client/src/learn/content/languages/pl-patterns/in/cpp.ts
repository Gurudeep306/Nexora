import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/** Nested loops and patterns, in C++. */
const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-pat-rect': prog`
for (int r = 1; r <= rows; r++) {   // @start,row
  for (int c = 1; c <= n; c++) {   // @again
    std::cout << "*";   // @cell
  }
  std::cout << "\n";   // @line,done
}
`,
    'pl-pat-triangle': prog`
for (int r = 1; r <= n; r++) {   // @start,row
  for (int c = 1; c <= r; c++) {   // @again
    std::cout << "*";   // @cell
  }
  std::cout << "\n";   // @line,done
}
`,
    'pl-pat-pyramid': prog`
for (int r = 1; r <= n; r++) {   // @start,row
  int gap = n - r;
  for (int c = 1; c <= gap; c++) {
    std::cout << " ";   // @space
  }
  for (int c = 1; c < 2 * r; c++) {
    std::cout << "*";   // @star
  }
  std::cout << "\n";   // @line,done
}
`,
    'pl-pat-numbers': prog`
for (int r = 1; r <= n; r++) {   // @start,row
  for (int c = 1; c <= n; c++) {
    std::cout << std::setw(4)   // @cell
              << r * c;
  }
  std::cout << "\n";   // @line,done
}
`,
    'pl-pat-frame': prog`
for (int r = 1; r <= n; r++) {   // @start
  for (int c = 1; c <= n; c++) {
    if (r == 1 || r == n   // @ask
      || c == 1 || c == n) {
      std::cout << "*";   // @star
    } else {
      std::cout << " ";   // @space
    }
  }
  std::cout << "\n";   // @line,done
}
`,
  },
  syntax: {
    put: [['std::cout <<', 'sends text to the screen'], ' ', ['"*"', 'no \\n inside, so the next print joins on'], ';'],
    upto: ['for (int ', ['c = 1', 'the column, starting at 1'], '; ', ['c <= r', 'the last column is the row number'], '; ', ['c++', 'the next column'], ') {'],
    spaces: ['for (int ', ['c = 1', 'the column, starting at 1'], '; ', ['c <= n - r', 'fewer spaces on every row'], '; ', ['c++', 'the next column'], ') {'],
    width: ['std::cout << ', ['std::setw(4)', 'the next value takes 4 places'], ' << ', ['r * c', 'row times column'], ';'],
    edges: [['r == 1', 'the top row'], ' ', ['||', 'one yes is enough'], ' ', ['r == n', 'the bottom row'], ' || ', ['c == 1', 'the left column'], ' || ', ['c == n', 'the right column']],
  },
  bridge: {
    nest: {
      code: prog`
for (int r = 1; r <= 3; r++) {
    for (int c = 1; c <= 5; c++) {
        std::cout << "*";
    }
    std::cout << "\n";
}`,
      rows: {
        stay: { code: 'std::cout << "*";', look: 'std::cout << "*";' },
        end: { code: 'std::cout << "\\n";', look: 'std::cout << "\\n";' },
      },
    },
    upto: {
      code: prog`
for (int r = 1; r <= n; r++) {
    for (int c = 1; c <= r; c++) {
        std::cout << "*";
    }
    std::cout << "\n";
}`,
      rows: {
        last: { code: 'c <= r', look: 'c <= r' },
      },
    },
    repeat: {
      code: 'std::cout << std::string(n - r, \' \') << std::string(r, \'*\') << "\\n";',
      rows: {
        many: { code: "std::string(r, '*')", look: 'string(r, *)', note: 'Single quotes: one character, r times.' },
      },
    },
    width: {
      code: prog`
for (int r = 1; r <= n; r++) {
    for (int c = 1; c <= n; c++) {
        std::cout << std::setw(4) << r * c;
    }
    std::cout << "\n";
}`,
      rows: {
        four: { code: 'std::setw(4)', look: 'setw', note: 'Needs #include <iomanip>, and holds for one value only.' },
      },
    },
    edges: {
      code: prog`
if (r == 1 || r == n || c == 1 || c == n) {
    std::cout << "*";
} else {
    std::cout << " ";
}`,
      rows: {
        any: { code: 'r == 1 || r == n', look: '== ||' },
      },
    },
  },
  labs: {
    rect: {
      code: prog`
#include <iostream>

int main() {
    for (int r = 1; r <= 2; r++) {
        for (int c = 1; c <= 4; c++) {
            std::cout << "*";
        }
        std::cout << "\n";
    }
}
`,
      out: '****\n****\n',
    },
    down: {
      code: prog`
#include <iostream>

int main() {
    for (int r = 1; r <= 3; r++) {
        for (int c = r; c <= 3; c++) {
            std::cout << "*";
        }
        std::cout << "\n";
    }
}
`,
      out: '***\n**\n*\n',
    },
    lean: {
      code: prog`
#include <iostream>

int main() {
    int n = 3;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n - r; c++) {
            std::cout << " ";
        }
        for (int c = 1; c <= r; c++) {
            std::cout << "*";
        }
        std::cout << "\n";
    }
}
`,
      out: '  *\n **\n***\n',
    },
    digits: {
      code: prog`
#include <iostream>

int main() {
    for (int r = 1; r <= 3; r++) {
        for (int c = 1; c <= r; c++) {
            std::cout << c;
        }
        std::cout << "\n";
    }
}
`,
      out: '1\n12\n123\n',
    },
    count: {
      code: prog`
#include <iostream>

int main() {
    int n = 4;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n; c++) {
            if (r == 1 || r == n || c == 1 || c == n) {
                std::cout << "*";
            } else {
                std::cout << " ";
            }
        }
        std::cout << "\n";
    }
}
`,
      out: '****\n*  *\n*  *\n****\n',
    },
  },
  breaks: {
    newline: {
      kind: 'wrong',
      line: 7,
      code: prog`
#include <iostream>

int main() {
    for (int r = 1; r <= 2; r++) {
        for (int c = 1; c <= 3; c++) {
            std::cout << "*";
            std::cout << "\n";
        }
    }
}
`,
      shows: '*\n*\n*\n*\n*\n*\n',
      why: 'The line ends after every star, because that line stands inside the inner loop. It belongs after it.',
      fix: prog`
#include <iostream>

int main() {
    for (int r = 1; r <= 2; r++) {
        for (int c = 1; c <= 3; c++) {
            std::cout << "*";
        }
        std::cout << "\n";
    }
}
`,
      out: '***\n***\n',
    },
    zero: {
      kind: 'wrong',
      line: [4, 5],
      code: prog`
#include <iostream>

int main() {
    for (int r = 0; r < 3; r++) {
        for (int c = 0; c < r; c++) {
            std::cout << "*";
        }
        std::cout << "\n";
    }
}
`,
      shows: '\n*\n**\n',
      why: 'Counting from 0 makes the first row 0 stars long. Start the rows at 1, or print r + 1 stars.',
      fix: prog`
#include <iostream>

int main() {
    for (int r = 1; r <= 3; r++) {
        for (int c = 1; c <= r; c++) {
            std::cout << "*";
        }
        std::cout << "\n";
    }
}
`,
      out: '*\n**\n***\n',
    },
    slope: {
      kind: 'wrong',
      line: 6,
      code: prog`
#include <iostream>

int main() {
    int n = 3;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= r; c++) {
            std::cout << " ";
        }
        for (int c = 1; c <= r; c++) {
            std::cout << "*";
        }
        std::cout << "\n";
    }
}
`,
      shows: ' *\n  **\n   ***\n',
      why: 'The spaces grow with the row, so every row is pushed further right. They have to shrink: n - r.',
      fix: prog`
#include <iostream>

int main() {
    int n = 3;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n - r; c++) {
            std::cout << " ";
        }
        for (int c = 1; c <= r; c++) {
            std::cout << "*";
        }
        std::cout << "\n";
    }
}
`,
      out: '  *\n **\n***\n',
    },
    columns: {
      kind: 'wrong',
      line: 6,
      code: prog`
#include <iostream>

int main() {
    for (int r = 3; r <= 4; r++) {
        for (int c = 1; c <= 4; c++) {
            std::cout << r * c << " ";
        }
        std::cout << "\n";
    }
}
`,
      shows: '3 6 9 12 \n4 8 12 16 \n',
      why: 'Numbers with two digits push the rest along. Give every number the same width.',
      fix: prog`
#include <iomanip>
#include <iostream>

int main() {
    for (int r = 3; r <= 4; r++) {
        for (int c = 1; c <= 4; c++) {
            std::cout << std::setw(4) << r * c;
        }
        std::cout << "\n";
    }
}
`,
      out: '   3   6   9  12\n   4   8  12  16\n',
    },
    corners: {
      kind: 'wrong',
      line: 7,
      code: prog`
#include <iostream>

int main() {
    int n = 4;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n; c++) {
            if ((r == 1 || r == n) && (c == 1 || c == n)) {
                std::cout << "*";
            } else {
                std::cout << " ";
            }
        }
        std::cout << "\n";
    }
}
`,
      shows: '*  *\n    \n    \n*  *\n',
      why: '"And" wants a cell on two edges at once, which only the corners are. One edge is enough: "or".',
      fix: prog`
#include <iostream>

int main() {
    int n = 4;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n; c++) {
            if (r == 1 || r == n || c == 1 || c == n) {
                std::cout << "*";
            } else {
                std::cout << " ";
            }
        }
        std::cout << "\n";
    }
}
`,
      out: '****\n*  *\n*  *\n****\n',
    },
  },
  arrange: {
    triangle: {
      before: prog`
#include <iostream>

int main() {
    int n;
    std::cin >> n;`,
      lines: [
        '    for (int r = 1; r <= n; r++) {',
        '        for (int c = 1; c <= {{r|n}}; c++) {',
        '            std::cout << "*";',
        '        }',
        '        std::cout << "\\n";',
      ],
      after: prog`
    }
}
`,
      out: '*\n**\n***\n',
    },
    floyd: {
      before: prog`
#include <iomanip>
#include <iostream>

int main() {
    int n;
    std::cin >> n;`,
      lines: [
        '    int k = 1;',
        '    for (int r = 1; r <= n; r++) {',
        '        for (int c = 1; c <= {{r|n}}; c++) {',
        '            std::cout << std::setw(4) << k;',
        '            k = k + 1;',
        '        }',
        '        std::cout << "\\n";',
      ],
      after: prog`
    }
}
`,
      out: '   1\n   2   3\n   4   5   6\n',
    },
  },
  makes: {
    rect: {
      starter: prog`
#include <iostream>

int main() {
    int rows, cols;
    std::cin >> rows >> cols;
    for (int r = 1; r <= rows; r++) {
        std::cout << "*";   // one star is not a row
        std::cout << "\n";
    }
}
`,
      idiom: 'A row can be made in one go: `std::string(cols, \'*\')`.',
    },
    down: {
      starter: prog`
#include <iostream>

int main() {
    int n;
    std::cin >> n;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= r; c++) {
            std::cout << "*";
        }
        std::cout << "\n";
    }
}
`,
      idiom: 'Or let the rows count down: `for (int r = n; r >= 1; r--)`, with r stars in each.',
    },
    pyramid: {
      starter: prog`
#include <iostream>

int main() {
    int n;
    std::cin >> n;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n - r; c++) {
            std::cout << " ";
        }
        for (int c = 1; c <= r; c++) {
            std::cout << "*";
        }
        std::cout << "\n";
    }
}
`,
      idiom: 'Each part in one go: `std::string(n - r, \' \')`, then `std::string(2 * r - 1, \'*\')`.',
    },
    table: {
      starter: prog`
#include <iomanip>
#include <iostream>

int main() {
    int n;
    std::cin >> n;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n; c++) {
            std::cout << std::setw(4) << c;
        }
        std::cout << "\n";
    }
}
`,
      idiom: 'C++20 can write it like Python: `std::format("{:4}", r * c)`.',
    },
    frame: {
      starter: prog`
#include <iostream>

int main() {
    int n;
    std::cin >> n;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n; c++) {
            if (r == 1 || r == n) {
                std::cout << "*";
            } else {
                std::cout << " ";
            }
        }
        std::cout << "\n";
    }
}
`,
      idiom: 'With the question in a `bool edge`, one line prints both: `std::cout << (edge ? \'*\' : \' \')`.',
    },
  },
}
export default pack
