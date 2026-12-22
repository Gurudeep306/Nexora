import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/** Nested loops and patterns, in C. */
const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-pat-rect': prog`
for (int r = 1; r <= rows; r++) {   // @start,row
  for (int c = 1; c <= n; c++) {   // @again
    printf("*");   // @cell
  }
  printf("\n");   // @line,done
}
`,
    'pl-pat-triangle': prog`
for (int r = 1; r <= n; r++) {   // @start,row
  for (int c = 1; c <= r; c++) {   // @again
    printf("*");   // @cell
  }
  printf("\n");   // @line,done
}
`,
    'pl-pat-pyramid': prog`
for (int r = 1; r <= n; r++) {   // @start,row
  int gap = n - r;
  for (int c = 1; c <= gap; c++) {
    printf(" ");   // @space
  }
  for (int c = 1; c < 2 * r; c++) {
    printf("*");   // @star
  }
  printf("\n");   // @line,done
}
`,
    'pl-pat-numbers': prog`
for (int r = 1; r <= n; r++) {   // @start,row
  for (int c = 1; c <= n; c++) {
    printf("%4d", r * c);   // @cell
  }
  printf("\n");   // @line,done
}
`,
    'pl-pat-frame': prog`
for (int r = 1; r <= n; r++) {   // @start
  for (int c = 1; c <= n; c++) {
    if (r == 1 || r == n   // @ask
      || c == 1 || c == n) {
      printf("*");   // @star
    } else {
      printf(" ");   // @space
    }
  }
  printf("\n");   // @line,done
}
`,
  },
  syntax: {
    put: [['printf', 'prints exactly what you give it'], '(', ['"*"', 'no \\n inside, so the next print joins on'], ');'],
    upto: ['for (int ', ['c = 1', 'the column, starting at 1'], '; ', ['c <= r', 'the last column is the row number'], '; ', ['c++', 'the next column'], ') {'],
    spaces: ['for (int ', ['c = 1', 'the column, starting at 1'], '; ', ['c <= n - r', 'fewer spaces on every row'], '; ', ['c++', 'the next column'], ') {'],
    width: ['printf("', ['%4d', 'a whole number, in 4 places'], '", ', ['r * c', 'row times column'], ');'],
    edges: [['r == 1', 'the top row'], ' ', ['||', 'one yes is enough'], ' ', ['r == n', 'the bottom row'], ' || ', ['c == 1', 'the left column'], ' || ', ['c == n', 'the right column']],
  },
  bridge: {
    nest: {
      code: prog`
for (int r = 1; r <= 3; r++) {
    for (int c = 1; c <= 5; c++) {
        printf("*");
    }
    printf("\n");
}`,
      rows: {
        stay: { code: 'printf("*");', look: 'printf("*");' },
        end: { code: 'printf("\\n");', look: 'printf("\\n");' },
      },
    },
    upto: {
      code: prog`
for (int r = 1; r <= n; r++) {
    for (int c = 1; c <= r; c++) {
        printf("*");
    }
    printf("\n");
}`,
      rows: {
        last: { code: 'c <= r', look: 'c <= r' },
      },
    },
    repeat: {
      code: prog`
for (int c = 1; c <= n - r; c++) {
    printf(" ");
}
for (int c = 1; c <= r; c++) {
    printf("*");
}
printf("\n");`,
      rows: {
        many: { none: true, instead: 'C has nothing for this. Print the stars one at a time in a loop.' },
      },
    },
    width: {
      code: prog`
for (int r = 1; r <= n; r++) {
    for (int c = 1; c <= n; c++) {
        printf("%4d", r * c);
    }
    printf("\n");
}`,
      rows: {
        four: { code: '%4d', look: '%4d' },
      },
    },
    edges: {
      code: prog`
if (r == 1 || r == n || c == 1 || c == n) {
    printf("*");
} else {
    printf(" ");
}`,
      rows: {
        any: { code: 'r == 1 || r == n', look: '== ||' },
      },
    },
  },
  labs: {
    rect: {
      code: prog`
#include <stdio.h>

int main(void) {
    for (int r = 1; r <= 2; r++) {
        for (int c = 1; c <= 4; c++) {
            printf("*");
        }
        printf("\n");
    }
    return 0;
}
`,
      out: '****\n****\n',
    },
    down: {
      code: prog`
#include <stdio.h>

int main(void) {
    for (int r = 1; r <= 3; r++) {
        for (int c = r; c <= 3; c++) {
            printf("*");
        }
        printf("\n");
    }
    return 0;
}
`,
      out: '***\n**\n*\n',
    },
    lean: {
      code: prog`
#include <stdio.h>

int main(void) {
    int n = 3;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n - r; c++) {
            printf(" ");
        }
        for (int c = 1; c <= r; c++) {
            printf("*");
        }
        printf("\n");
    }
    return 0;
}
`,
      out: '  *\n **\n***\n',
    },
    digits: {
      code: prog`
#include <stdio.h>

int main(void) {
    for (int r = 1; r <= 3; r++) {
        for (int c = 1; c <= r; c++) {
            printf("%d", c);
        }
        printf("\n");
    }
    return 0;
}
`,
      out: '1\n12\n123\n',
    },
    count: {
      code: prog`
#include <stdio.h>

int main(void) {
    int n = 4;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n; c++) {
            if (r == 1 || r == n || c == 1 || c == n) {
                printf("*");
            } else {
                printf(" ");
            }
        }
        printf("\n");
    }
    return 0;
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
#include <stdio.h>

int main(void) {
    for (int r = 1; r <= 2; r++) {
        for (int c = 1; c <= 3; c++) {
            printf("*");
            printf("\n");
        }
    }
    return 0;
}
`,
      shows: '*\n*\n*\n*\n*\n*\n',
      why: 'The line ends after every star, because that line stands inside the inner loop. It belongs after it.',
      fix: prog`
#include <stdio.h>

int main(void) {
    for (int r = 1; r <= 2; r++) {
        for (int c = 1; c <= 3; c++) {
            printf("*");
        }
        printf("\n");
    }
    return 0;
}
`,
      out: '***\n***\n',
    },
    zero: {
      kind: 'wrong',
      line: [4, 5],
      code: prog`
#include <stdio.h>

int main(void) {
    for (int r = 0; r < 3; r++) {
        for (int c = 0; c < r; c++) {
            printf("*");
        }
        printf("\n");
    }
    return 0;
}
`,
      shows: '\n*\n**\n',
      why: 'Counting from 0 makes the first row 0 stars long. Start the rows at 1, or print r + 1 stars.',
      fix: prog`
#include <stdio.h>

int main(void) {
    for (int r = 1; r <= 3; r++) {
        for (int c = 1; c <= r; c++) {
            printf("*");
        }
        printf("\n");
    }
    return 0;
}
`,
      out: '*\n**\n***\n',
    },
    slope: {
      kind: 'wrong',
      line: 6,
      code: prog`
#include <stdio.h>

int main(void) {
    int n = 3;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= r; c++) {
            printf(" ");
        }
        for (int c = 1; c <= r; c++) {
            printf("*");
        }
        printf("\n");
    }
    return 0;
}
`,
      shows: ' *\n  **\n   ***\n',
      why: 'The spaces grow with the row, so every row is pushed further right. They have to shrink: n - r.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int n = 3;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n - r; c++) {
            printf(" ");
        }
        for (int c = 1; c <= r; c++) {
            printf("*");
        }
        printf("\n");
    }
    return 0;
}
`,
      out: '  *\n **\n***\n',
    },
    columns: {
      kind: 'wrong',
      line: 6,
      code: prog`
#include <stdio.h>

int main(void) {
    for (int r = 3; r <= 4; r++) {
        for (int c = 1; c <= 4; c++) {
            printf("%d ", r * c);
        }
        printf("\n");
    }
    return 0;
}
`,
      shows: '3 6 9 12 \n4 8 12 16 \n',
      why: 'Numbers with two digits push the rest along. Give every number the same width.',
      fix: prog`
#include <stdio.h>

int main(void) {
    for (int r = 3; r <= 4; r++) {
        for (int c = 1; c <= 4; c++) {
            printf("%4d", r * c);
        }
        printf("\n");
    }
    return 0;
}
`,
      out: '   3   6   9  12\n   4   8  12  16\n',
    },
    corners: {
      kind: 'wrong',
      line: 7,
      code: prog`
#include <stdio.h>

int main(void) {
    int n = 4;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n; c++) {
            if ((r == 1 || r == n) && (c == 1 || c == n)) {
                printf("*");
            } else {
                printf(" ");
            }
        }
        printf("\n");
    }
    return 0;
}
`,
      shows: '*  *\n    \n    \n*  *\n',
      why: '"And" wants a cell on two edges at once, which only the corners are. One edge is enough: "or".',
      fix: prog`
#include <stdio.h>

int main(void) {
    int n = 4;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n; c++) {
            if (r == 1 || r == n || c == 1 || c == n) {
                printf("*");
            } else {
                printf(" ");
            }
        }
        printf("\n");
    }
    return 0;
}
`,
      out: '****\n*  *\n*  *\n****\n',
    },
  },
  arrange: {
    triangle: {
      before: prog`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;`,
      lines: [
        '    for (int r = 1; r <= n; r++) {',
        '        for (int c = 1; c <= {{r|n}}; c++) {',
        '            printf("*");',
        '        }',
        '        printf("\\n");',
      ],
      after: prog`
    }
    return 0;
}
`,
      out: '*\n**\n***\n',
    },
    floyd: {
      before: prog`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;`,
      lines: [
        '    int k = 1;',
        '    for (int r = 1; r <= n; r++) {',
        '        for (int c = 1; c <= {{r|n}}; c++) {',
        '            printf("%4d", k);',
        '            k = k + 1;',
        '        }',
        '        printf("\\n");',
      ],
      after: prog`
    }
    return 0;
}
`,
      out: '   1\n   2   3\n   4   5   6\n',
    },
  },
  makes: {
    rect: {
      starter: prog`
#include <stdio.h>

int main(void) {
    int rows, cols;
    if (scanf("%d %d", &rows, &cols) != 2) return 1;
    for (int r = 1; r <= rows; r++) {
        printf("*");   // one star is not a row
        printf("\n");
    }
    return 0;
}
`,
      idiom: 'C can\'t repeat text, so two loops are the real thing. For one character, `putchar(\'*\')` is enough.',
    },
    down: {
      starter: prog`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= r; c++) {
            printf("*");
        }
        printf("\n");
    }
    return 0;
}
`,
      idiom: 'Or let the rows count down: `for (int r = n; r >= 1; r--)`, with r stars in each.',
    },
    pyramid: {
      starter: prog`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n - r; c++) {
            printf(" ");
        }
        for (int c = 1; c <= r; c++) {
            printf("*");
        }
        printf("\n");
    }
    return 0;
}
`,
      idiom: 'The spaces have a shortcut: `printf("%*s", n - r, "")` prints n - r of them.',
    },
    table: {
      starter: prog`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n; c++) {
            printf("%4d", c);
        }
        printf("\n");
    }
    return 0;
}
`,
      idiom: '`%4d` puts the number to the right of its 4 places, `%-4d` to the left.',
    },
    frame: {
      starter: prog`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n; c++) {
            if (r == 1 || r == n) {
                printf("*");
            } else {
                printf(" ");
            }
        }
        printf("\n");
    }
    return 0;
}
`,
      idiom: 'With the question in a `bool edge`, one line prints both: `putchar(edge ? \'*\' : \' \')`.',
    },
  },
}
export default pack
