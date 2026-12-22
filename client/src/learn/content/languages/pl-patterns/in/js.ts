import type { LangPack } from '../../pack'
import { BT, prog } from '../../prog'

/** Nested loops and patterns, in JavaScript. */
const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-pat-rect': prog`
for (let r = 1; r <= rows; r++) {   // @start,row
  for (let c = 1; c <= n; c++) {   // @again
    process.stdout.write("*");   // @cell
  }
  console.log();   // @line,done
}
`,
    'pl-pat-triangle': prog`
for (let r = 1; r <= n; r++) {   // @start,row
  for (let c = 1; c <= r; c++) {   // @again
    process.stdout.write("*");   // @cell
  }
  console.log();   // @line,done
}
`,
    'pl-pat-pyramid': prog`
for (let r = 1; r <= n; r++) {   // @start,row
  const gap = n - r;
  for (let c = 1; c <= gap; c++) {
    process.stdout.write(" ");   // @space
  }
  for (let c = 1; c < 2 * r; c++) {
    process.stdout.write("*");   // @star
  }
  console.log();   // @line,done
}
`,
    'pl-pat-numbers': prog`
for (let r = 1; r <= n; r++) {   // @start,row
  for (let c = 1; c <= n; c++) {
    const t = String(r * c);
    process.stdout.write(   // @cell
      t.padStart(4));
  }
  console.log();   // @line,done
}
`,
    'pl-pat-frame': prog`
for (let r = 1; r <= n; r++) {   // @start
  for (let c = 1; c <= n; c++) {
    if (r === 1 || r === n   // @ask
        || c === 1 || c === n) {
      process.stdout.write("*");   // @star
    } else {
      process.stdout.write(" ");   // @space
    }
  }
  console.log();   // @line,done
}
`,
  },
  syntax: {
    put: [['process.stdout', 'the screen, in Node'], '.', ['write', 'unlike console.log, it stays on this line'], '(', ['"*"', 'what to print'], ');'],
    upto: ['for (let ', ['c = 1', 'the column, starting at 1'], '; ', ['c <= r', 'the last column is the row number'], '; ', ['c++', 'the next column'], ') {'],
    spaces: ['for (let ', ['c = 1', 'the column, starting at 1'], '; ', ['c <= n - r', 'fewer spaces on every row'], '; ', ['c++', 'the next column'], ') {'],
    width: ['process.stdout.write(', ['String(r * c)', 'row times column, as text'], ['.padStart(4)', 'spaces in front until it fills 4 places'], ');'],
    edges: [['r === 1', 'the top row'], ' ', ['||', 'one yes is enough'], ' ', ['r === n', 'the bottom row'], ' || ', ['c === 1', 'the left column'], ' || ', ['c === n', 'the right column']],
  },
  bridge: {
    nest: {
      code: prog`
for (let r = 1; r <= 3; r++) {
  for (let c = 1; c <= 5; c++) {
    process.stdout.write("*");
  }
  console.log();
}`,
      rows: {
        stay: { code: 'process.stdout.write("*");', look: 'process.stdout.write("*");' },
        end: { code: 'console.log();', look: 'console.log();' },
      },
    },
    upto: {
      code: prog`
for (let r = 1; r <= n; r++) {
  for (let c = 1; c <= r; c++) {
    process.stdout.write("*");
  }
  console.log();
}`,
      rows: {
        last: { code: 'c <= r', look: 'c <= r' },
      },
    },
    repeat: {
      code: 'console.log(" ".repeat(n - r) + "*".repeat(r));',
      rows: {
        many: { code: '"*".repeat(r)', look: '.repeat' },
      },
    },
    width: {
      code: prog`
for (let r = 1; r <= n; r++) {
  for (let c = 1; c <= n; c++) {
    process.stdout.write(String(r * c).padStart(4));
  }
  console.log();
}`,
      rows: {
        four: { code: '.padStart(4)', look: 'padStart', note: 'Works on text, so make the number text first.' },
      },
    },
    edges: {
      code: prog`
if (r === 1 || r === n || c === 1 || c === n) {
  process.stdout.write("*");
} else {
  process.stdout.write(" ");
}`,
      rows: {
        any: { code: 'r === 1 || r === n', look: '=== ||' },
      },
    },
  },
  labs: {
    rect: {
      code: prog`
for (let r = 1; r <= 2; r++) {
  for (let c = 1; c <= 4; c++) {
    process.stdout.write("*");
  }
  console.log();
}
`,
      out: '****\n****\n',
    },
    down: {
      code: prog`
for (let r = 1; r <= 3; r++) {
  for (let c = r; c <= 3; c++) {
    process.stdout.write("*");
  }
  console.log();
}
`,
      out: '***\n**\n*\n',
    },
    lean: {
      code: prog`
const n = 3;
for (let r = 1; r <= n; r++) {
  for (let c = 1; c <= n - r; c++) {
    process.stdout.write(" ");
  }
  for (let c = 1; c <= r; c++) {
    process.stdout.write("*");
  }
  console.log();
}
`,
      out: '  *\n **\n***\n',
    },
    digits: {
      code: prog`
for (let r = 1; r <= 3; r++) {
  for (let c = 1; c <= r; c++) {
    process.stdout.write(String(c));
  }
  console.log();
}
`,
      out: '1\n12\n123\n',
    },
    count: {
      code: prog`
const n = 4;
for (let r = 1; r <= n; r++) {
  for (let c = 1; c <= n; c++) {
    if (r === 1 || r === n || c === 1 || c === n) {
      process.stdout.write("*");
    } else {
      process.stdout.write(" ");
    }
  }
  console.log();
}
`,
      out: '****\n*  *\n*  *\n****\n',
    },
  },
  breaks: {
    newline: {
      kind: 'wrong',
      line: 4,
      code: prog`
for (let r = 1; r <= 2; r++) {
  for (let c = 1; c <= 3; c++) {
    process.stdout.write("*");
    console.log();
  }
}
`,
      shows: '*\n*\n*\n*\n*\n*\n',
      why: 'The line ends after every star, because that line stands inside the inner loop. It belongs after it.',
      fix: prog`
for (let r = 1; r <= 2; r++) {
  for (let c = 1; c <= 3; c++) {
    process.stdout.write("*");
  }
  console.log();
}
`,
      out: '***\n***\n',
    },
    zero: {
      kind: 'wrong',
      line: [1, 2],
      code: prog`
for (let r = 0; r < 3; r++) {
  for (let c = 0; c < r; c++) {
    process.stdout.write("*");
  }
  console.log();
}
`,
      shows: '\n*\n**\n',
      why: 'Counting from 0 makes the first row 0 stars long. Start the rows at 1, or print r + 1 stars.',
      fix: prog`
for (let r = 1; r <= 3; r++) {
  for (let c = 1; c <= r; c++) {
    process.stdout.write("*");
  }
  console.log();
}
`,
      out: '*\n**\n***\n',
    },
    slope: {
      kind: 'wrong',
      line: 3,
      code: prog`
const n = 3;
for (let r = 1; r <= n; r++) {
  for (let c = 1; c <= r; c++) {
    process.stdout.write(" ");
  }
  for (let c = 1; c <= r; c++) {
    process.stdout.write("*");
  }
  console.log();
}
`,
      shows: ' *\n  **\n   ***\n',
      why: 'The spaces grow with the row, so every row is pushed further right. They have to shrink: n - r.',
      fix: prog`
const n = 3;
for (let r = 1; r <= n; r++) {
  for (let c = 1; c <= n - r; c++) {
    process.stdout.write(" ");
  }
  for (let c = 1; c <= r; c++) {
    process.stdout.write("*");
  }
  console.log();
}
`,
      out: '  *\n **\n***\n',
    },
    columns: {
      kind: 'wrong',
      line: 3,
      code: prog`
for (let r = 3; r <= 4; r++) {
  for (let c = 1; c <= 4; c++) {
    process.stdout.write(${BT}${'$'}{r * c} ${BT});
  }
  console.log();
}
`,
      shows: '3 6 9 12 \n4 8 12 16 \n',
      why: 'Numbers with two digits push the rest along. Give every number the same width.',
      fix: prog`
for (let r = 3; r <= 4; r++) {
  for (let c = 1; c <= 4; c++) {
    process.stdout.write(String(r * c).padStart(4));
  }
  console.log();
}
`,
      out: '   3   6   9  12\n   4   8  12  16\n',
    },
    corners: {
      kind: 'wrong',
      line: 4,
      code: prog`
const n = 4;
for (let r = 1; r <= n; r++) {
  for (let c = 1; c <= n; c++) {
    if ((r === 1 || r === n) && (c === 1 || c === n)) {
      process.stdout.write("*");
    } else {
      process.stdout.write(" ");
    }
  }
  console.log();
}
`,
      shows: '*  *\n    \n    \n*  *\n',
      why: '"And" wants a cell on two edges at once, which only the corners are. One edge is enough: "or".',
      fix: prog`
const n = 4;
for (let r = 1; r <= n; r++) {
  for (let c = 1; c <= n; c++) {
    if (r === 1 || r === n || c === 1 || c === n) {
      process.stdout.write("*");
    } else {
      process.stdout.write(" ");
    }
  }
  console.log();
}
`,
      out: '****\n*  *\n*  *\n****\n',
    },
  },
  arrange: {
    triangle: {
      before: prog`
const n = Number(require("fs").readFileSync(0, "utf8"));`,
      lines: [
        'for (let r = 1; r <= n; r++) {',
        '  for (let c = 1; c <= {{r|n}}; c++) {',
        '    process.stdout.write("*");',
        '  }',
        '  console.log();',
      ],
      after: prog`
}
`,
      out: '*\n**\n***\n',
    },
    floyd: {
      before: prog`
const n = Number(require("fs").readFileSync(0, "utf8"));`,
      lines: [
        'let k = 1;',
        'for (let r = 1; r <= n; r++) {',
        '  for (let c = 1; c <= {{r|n}}; c++) {',
        '    process.stdout.write(String(k).padStart(4));',
        '    k = k + 1;',
        '  }',
        '  console.log();',
      ],
      after: prog`
}
`,
      out: '   1\n   2   3\n   4   5   6\n',
    },
  },
  makes: {
    rect: {
      starter: prog`
const [rows, cols] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);
for (let r = 1; r <= rows; r++) {
  process.stdout.write("*");   // one star is not a row
  console.log();
}
`,
      idiom: 'Text can repeat itself, so the inner loop becomes `"*".repeat(cols)`.',
    },
    down: {
      starter: prog`
const n = Number(require("fs").readFileSync(0, "utf8"));
for (let r = 1; r <= n; r++) {
  for (let c = 1; c <= r; c++) {
    process.stdout.write("*");
  }
  console.log();
}
`,
      idiom: 'Or let the rows count down: `for (let r = n; r >= 1; r--)`, with r stars in each.',
    },
    pyramid: {
      starter: prog`
const n = Number(require("fs").readFileSync(0, "utf8"));
for (let r = 1; r <= n; r++) {
  for (let c = 1; c <= n - r; c++) {
    process.stdout.write(" ");
  }
  for (let c = 1; c <= r; c++) {
    process.stdout.write("*");
  }
  console.log();
}
`,
      idiom: 'In one line: `" ".repeat(n - r) + "*".repeat(2 * r - 1)`.',
    },
    table: {
      starter: prog`
const n = Number(require("fs").readFileSync(0, "utf8"));
for (let r = 1; r <= n; r++) {
  for (let c = 1; c <= n; c++) {
    process.stdout.write(String(c).padStart(4));
  }
  console.log();
}
`,
      idiom: '`padStart(4)` puts the text to the right of its 4 places, `padEnd(4)` to the left.',
    },
    frame: {
      starter: prog`
const n = Number(require("fs").readFileSync(0, "utf8"));
for (let r = 1; r <= n; r++) {
  for (let c = 1; c <= n; c++) {
    if (r === 1 || r === n) {
      process.stdout.write("*");
    } else {
      process.stdout.write(" ");
    }
  }
  console.log();
}
`,
      idiom: 'With the question in a `const edge`, one line prints both: `process.stdout.write(edge ? "*" : " ")`.',
    },
  },
}
export default pack
