import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/** Nested loops and patterns, in Java. */
const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-pat-rect': prog`
for (int r = 1; r <= rows; r++) {   // @start,row
  for (int c = 1; c <= n; c++) {   // @again
    System.out.print("*");   // @cell
  }
  System.out.println();   // @line,done
}
`,
    'pl-pat-triangle': prog`
for (int r = 1; r <= n; r++) {   // @start,row
  for (int c = 1; c <= r; c++) {   // @again
    System.out.print("*");   // @cell
  }
  System.out.println();   // @line,done
}
`,
    'pl-pat-pyramid': prog`
for (int r = 1; r <= n; r++) {   // @start,row
  int gap = n - r;
  for (int c = 1; c <= gap; c++) {
    System.out.print(" ");   // @space
  }
  for (int c = 1; c < 2 * r; c++) {
    System.out.print("*");   // @star
  }
  System.out.println();   // @line,done
}
`,
    'pl-pat-numbers': prog`
for (int r = 1; r <= n; r++) {   // @start,row
  for (int c = 1; c <= n; c++) {
    System.out.printf(   // @cell
        "%4d", r * c);
  }
  System.out.println();   // @line,done
}
`,
    'pl-pat-frame': prog`
for (int r = 1; r <= n; r++) {   // @start
  for (int c = 1; c <= n; c++) {
    if (r == 1 || r == n   // @ask
      || c == 1 || c == n) {
      System.out.print("*");   // @star
    } else {
      System.out.print(" ");   // @space
    }
  }
  System.out.println();   // @line,done
}
`,
  },
  syntax: {
    put: [['System.out.', 'the screen'], ['print', 'print without ln: stay on this line'], '(', ['"*"', 'what to print'], ');'],
    upto: ['for (int ', ['c = 1', 'the column, starting at 1'], '; ', ['c <= r', 'the last column is the row number'], '; ', ['c++', 'the next column'], ') {'],
    spaces: ['for (int ', ['c = 1', 'the column, starting at 1'], '; ', ['c <= n - r', 'fewer spaces on every row'], '; ', ['c++', 'the next column'], ') {'],
    width: ['System.out.', ['printf', 'print with a pattern'], '("', ['%4d', 'a whole number, in 4 places'], '", ', ['r * c', 'row times column'], ');'],
    edges: [['r == 1', 'the top row'], ' ', ['||', 'one yes is enough'], ' ', ['r == n', 'the bottom row'], ' || ', ['c == 1', 'the left column'], ' || ', ['c == n', 'the right column']],
  },
  bridge: {
    nest: {
      code: prog`
for (int r = 1; r <= 3; r++) {
    for (int c = 1; c <= 5; c++) {
        System.out.print("*");
    }
    System.out.println();
}`,
      rows: {
        stay: { code: 'System.out.print("*");', look: 'System.out.print("*");' },
        end: { code: 'System.out.println();', look: 'System.out.println();' },
      },
    },
    upto: {
      code: prog`
for (int r = 1; r <= n; r++) {
    for (int c = 1; c <= r; c++) {
        System.out.print("*");
    }
    System.out.println();
}`,
      rows: {
        last: { code: 'c <= r', look: 'c <= r' },
      },
    },
    repeat: {
      code: 'System.out.println(" ".repeat(n - r) + "*".repeat(r));',
      rows: {
        many: { code: '"*".repeat(r)', look: '.repeat' },
      },
    },
    width: {
      code: prog`
for (int r = 1; r <= n; r++) {
    for (int c = 1; c <= n; c++) {
        System.out.printf("%4d", r * c);
    }
    System.out.println();
}`,
      rows: {
        four: { code: '%4d', look: '%4d' },
      },
    },
    edges: {
      code: prog`
if (r == 1 || r == n || c == 1 || c == n) {
    System.out.print("*");
} else {
    System.out.print(" ");
}`,
      rows: {
        any: { code: 'r == 1 || r == n', look: '== ||' },
      },
    },
  },
  labs: {
    rect: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        for (int r = 1; r <= 2; r++) {
            for (int c = 1; c <= 4; c++) {
                System.out.print("*");
            }
            System.out.println();
        }
    }
}
`,
      out: '****\n****\n',
    },
    down: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        for (int r = 1; r <= 3; r++) {
            for (int c = r; c <= 3; c++) {
                System.out.print("*");
            }
            System.out.println();
        }
    }
}
`,
      out: '***\n**\n*\n',
    },
    lean: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int n = 3;
        for (int r = 1; r <= n; r++) {
            for (int c = 1; c <= n - r; c++) {
                System.out.print(" ");
            }
            for (int c = 1; c <= r; c++) {
                System.out.print("*");
            }
            System.out.println();
        }
    }
}
`,
      out: '  *\n **\n***\n',
    },
    digits: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        for (int r = 1; r <= 3; r++) {
            for (int c = 1; c <= r; c++) {
                System.out.print(c);
            }
            System.out.println();
        }
    }
}
`,
      out: '1\n12\n123\n',
    },
    count: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int n = 4;
        for (int r = 1; r <= n; r++) {
            for (int c = 1; c <= n; c++) {
                if (r == 1 || r == n || c == 1 || c == n) {
                    System.out.print("*");
                } else {
                    System.out.print(" ");
                }
            }
            System.out.println();
        }
    }
}
`,
      out: '****\n*  *\n*  *\n****\n',
    },
  },
  breaks: {
    newline: {
      kind: 'wrong',
      line: 6,
      code: prog`
public class Main {
    public static void main(String[] args) {
        for (int r = 1; r <= 2; r++) {
            for (int c = 1; c <= 3; c++) {
                System.out.print("*");
                System.out.println();
            }
        }
    }
}
`,
      shows: '*\n*\n*\n*\n*\n*\n',
      why: 'The line ends after every star, because that line stands inside the inner loop. It belongs after it.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        for (int r = 1; r <= 2; r++) {
            for (int c = 1; c <= 3; c++) {
                System.out.print("*");
            }
            System.out.println();
        }
    }
}
`,
      out: '***\n***\n',
    },
    zero: {
      kind: 'wrong',
      line: [3, 4],
      code: prog`
public class Main {
    public static void main(String[] args) {
        for (int r = 0; r < 3; r++) {
            for (int c = 0; c < r; c++) {
                System.out.print("*");
            }
            System.out.println();
        }
    }
}
`,
      shows: '\n*\n**\n',
      why: 'Counting from 0 makes the first row 0 stars long. Start the rows at 1, or print r + 1 stars.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        for (int r = 1; r <= 3; r++) {
            for (int c = 1; c <= r; c++) {
                System.out.print("*");
            }
            System.out.println();
        }
    }
}
`,
      out: '*\n**\n***\n',
    },
    slope: {
      kind: 'wrong',
      line: 5,
      code: prog`
public class Main {
    public static void main(String[] args) {
        int n = 3;
        for (int r = 1; r <= n; r++) {
            for (int c = 1; c <= r; c++) {
                System.out.print(" ");
            }
            for (int c = 1; c <= r; c++) {
                System.out.print("*");
            }
            System.out.println();
        }
    }
}
`,
      shows: ' *\n  **\n   ***\n',
      why: 'The spaces grow with the row, so every row is pushed further right. They have to shrink: n - r.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int n = 3;
        for (int r = 1; r <= n; r++) {
            for (int c = 1; c <= n - r; c++) {
                System.out.print(" ");
            }
            for (int c = 1; c <= r; c++) {
                System.out.print("*");
            }
            System.out.println();
        }
    }
}
`,
      out: '  *\n **\n***\n',
    },
    columns: {
      kind: 'wrong',
      line: 5,
      code: prog`
public class Main {
    public static void main(String[] args) {
        for (int r = 3; r <= 4; r++) {
            for (int c = 1; c <= 4; c++) {
                System.out.print((r * c) + " ");
            }
            System.out.println();
        }
    }
}
`,
      shows: '3 6 9 12 \n4 8 12 16 \n',
      why: 'Numbers with two digits push the rest along. Give every number the same width.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        for (int r = 3; r <= 4; r++) {
            for (int c = 1; c <= 4; c++) {
                System.out.printf("%4d", r * c);
            }
            System.out.println();
        }
    }
}
`,
      out: '   3   6   9  12\n   4   8  12  16\n',
    },
    corners: {
      kind: 'wrong',
      line: 6,
      code: prog`
public class Main {
    public static void main(String[] args) {
        int n = 4;
        for (int r = 1; r <= n; r++) {
            for (int c = 1; c <= n; c++) {
                if ((r == 1 || r == n) && (c == 1 || c == n)) {
                    System.out.print("*");
                } else {
                    System.out.print(" ");
                }
            }
            System.out.println();
        }
    }
}
`,
      shows: '*  *\n    \n    \n*  *\n',
      why: '"And" wants a cell on two edges at once, which only the corners are. One edge is enough: "or".',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int n = 4;
        for (int r = 1; r <= n; r++) {
            for (int c = 1; c <= n; c++) {
                if (r == 1 || r == n || c == 1 || c == n) {
                    System.out.print("*");
                } else {
                    System.out.print(" ");
                }
            }
            System.out.println();
        }
    }
}
`,
      out: '****\n*  *\n*  *\n****\n',
    },
  },
  arrange: {
    triangle: {
      before: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();`,
      lines: [
        '        for (int r = 1; r <= n; r++) {',
        '            for (int c = 1; c <= {{r|n}}; c++) {',
        '                System.out.print("*");',
        '            }',
        '            System.out.println();',
      ],
      after: prog`
        }
    }
}
`,
      out: '*\n**\n***\n',
    },
    floyd: {
      before: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();`,
      lines: [
        '        int k = 1;',
        '        for (int r = 1; r <= n; r++) {',
        '            for (int c = 1; c <= {{r|n}}; c++) {',
        '                System.out.printf("%4d", k);',
        '                k = k + 1;',
        '            }',
        '            System.out.println();',
      ],
      after: prog`
        }
    }
}
`,
      out: '   1\n   2   3\n   4   5   6\n',
    },
  },
  makes: {
    rect: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int rows = in.nextInt();
        int cols = in.nextInt();
        for (int r = 1; r <= rows; r++) {
            System.out.print("*");   // one star is not a row
            System.out.println();
        }
    }
}
`,
      idiom: 'Text can repeat itself, so the inner loop becomes `"*".repeat(cols)`.',
    },
    down: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        for (int r = 1; r <= n; r++) {
            for (int c = 1; c <= r; c++) {
                System.out.print("*");
            }
            System.out.println();
        }
    }
}
`,
      idiom: 'Or let the rows count down: `for (int r = n; r >= 1; r--)`, with r stars in each.',
    },
    pyramid: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        for (int r = 1; r <= n; r++) {
            for (int c = 1; c <= n - r; c++) {
                System.out.print(" ");
            }
            for (int c = 1; c <= r; c++) {
                System.out.print("*");
            }
            System.out.println();
        }
    }
}
`,
      idiom: 'In one line: `" ".repeat(n - r) + "*".repeat(2 * r - 1)`.',
    },
    table: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        for (int r = 1; r <= n; r++) {
            for (int c = 1; c <= n; c++) {
                System.out.printf("%4d", c);
            }
            System.out.println();
        }
    }
}
`,
      idiom: '`%4d` puts the number to the right of its 4 places, `%-4d` to the left.',
    },
    frame: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        for (int r = 1; r <= n; r++) {
            for (int c = 1; c <= n; c++) {
                if (r == 1 || r == n) {
                    System.out.print("*");
                } else {
                    System.out.print(" ");
                }
            }
            System.out.println();
        }
    }
}
`,
      idiom: 'With the question in a `boolean edge`, one line prints both: `System.out.print(edge ? "*" : " ")`.',
    },
  },
}
export default pack
