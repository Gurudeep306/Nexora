import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/** Booleans and conditions, in C. */
const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-cond-question': prog`
scanf("%d", &marks);            // @start
bool passed = marks >= 40;      // @ask,answer,store
`,
    'pl-cond-range': prog`
bool ok = 3 <= x                // @start,low,out
       && x <= 7;               // @high,both,!out
`,
    'pl-cond-leap': prog`
bool leap = (y % 4 == 0         // @start,d4,skip100
         && y % 100 != 0)       // @d100,and,skip400,!skip100
         || y % 400 == 0;       // @d400,done,!skip400
`,
    'pl-cond-short': prog`
bool big = x != 0               // @start,left,skip,off,done
        && 10 / x >= 2;         // @right,!skip,!off
`,
    'pl-cond-demorgan': prog`
bool left1 = !(a && b);         // @start1,row1
bool right1 = !a || !b;         // @row1,same1
bool left2 = !(a || b);         // @start2,row2
bool right2 = !a && !b;         // @row2,same2
`,
    'pl-cond-truthy': prog`
bool truth = value;             // @start,test,done
`,
  },
  syntax: {
    store: [['bool', 'the type: true or false (from stdbool.h)'], ' ', ['passed', 'the name of the box'], ' ', ['=', 'stores what is on its right'], ' ', ['marks >= 40', 'a question; its answer is 1 or 0'], ';'],
    six: [['<', 'below'], '   ', ['<=', 'below or equal'], '   ', ['>', 'above'], '   ', ['>=', 'above or equal'], '   ', ['==', 'equal'], '   ', ['!=', 'not equal']],
    range: [['3 <= x', 'first question: is x at least 3?'], ' ', ['&&', 'and: both answers must be true'], ' ', ['x <= 7', 'second question: is x at most 7?']],
    logic: ['(', ['sat || sun', 'or: true when at least one is'], ') ', ['&&', 'and: true when both sides are'], ' ', ['!exam', 'not: turns true into false, false into true']],
    guard: [['x != 0', 'the guard, always checked first'], ' ', ['&&', 'stops here when the guard is false'], ' ', ['10 / x >= 2', 'runs only when dividing is safe']],
    empty: ['bool typed = ', ['name[0]', 'the first character of the text'], ' ', ['!=', 'is different from'], ' ', ['\'\\0\'', 'the end mark; first place means empty text'], ';'],
  },
  bridge: {
    store: {
      code: prog`
bool passed = marks >= 40;
printf("%d\n", passed);`,
      rows: {
        name: { code: 'bool passed = …', look: 'bool x =', note: 'bool needs #include <stdbool.h>.' },
        prints: { code: '1', look: '1', note: 'C prints 1 for true and 0 for false.' },
      },
    },
    range: {
      code: 'bool ok = 3 <= x && x <= 7;',
      rows: {
        both: { code: '3 <= x && x <= 7', look: '&&' },
        chain: { code: '3 <= x <= 7', look: 'chain', means: 'always', note: 'Compiles, but is always 1: it compares 0 or 1 with 7.' },
        equal: { code: 'x == 9', look: '==' },
      },
    },
    logic: {
      code: 'bool free = (sat || sun) && !exam;',
      rows: {
        and: { code: 'sat && sun', look: '&&' },
        or: { code: 'sat || sun', look: '||' },
        not: { code: '!exam', look: '!' },
      },
    },
    guard: {
      code: 'bool big = x != 0 && 10 / x >= 2;',
      rows: {
        stop: { code: 'a && b', look: '&&' },
        fallback: { code: 'name || "guest"', look: '||', means: 'bool', note: 'Gives 1, not the text. Use name[0] ? name : "guest".' },
      },
    },
    empty: {
      code: 'bool typed = name[0] != \'\\0\';',
      rows: {
        number: { code: 'if (count)', look: 'if (count)', note: '0 is false, every other number is true.' },
        text: { code: 'name[0] != \'\\0\'', look: 'first char' },
        list: { none: true, instead: 'An array never counts as empty. Keep its length yourself: n > 0.' },
      },
    },
  },
  labs: {
    store: {
      code: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int marks = 72;
    bool passed = marks >= 40;
    bool topper = marks > 90;
    printf("%d\n", passed);
    printf("%d\n", topper);
    return 0;
}
`,
      out: '1\n0\n',
      ask: { options: ['`0`, then `1`', '`1`, then `0`', '`true`, then `false`', '`72`, then `72`'], miss: ['It is the other way round: 72 >= 40 is a yes.', '', 'printf with %d prints a number, never the word.', 'A comparison gives an answer, not the number.'], why: 'In C a true comparison is the number 1 and a false one is 0.' },
    },
    edges: {
      code: prog`
#include <stdio.h>

int main(void) {
    int x = 10;
    printf("%d\n", x < 10);
    printf("%d\n", x <= 10);
    printf("%d\n", x != 10);
    return 0;
}
`,
      out: '0\n1\n0\n',
      ask: { options: ['`1`, then `1`, then `0`', '`0`, then `1`, then `1`', '`0`, then `1`, then `0`', '`0`, then `0`, then `1`'], miss: ['10 is not below 10. It stands right on the edge.', '`!=` asks whether they differ, and 10 is 10.', '', '`<=` includes the edge itself.'] },
    },
    not: {
      code: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    bool rain = false;
    bool cold = false;
    printf("%d\n", !rain && cold);
    printf("%d\n", !(rain && cold));
    return 0;
}
`,
      out: '0\n1\n',
      ask: { options: ['`0`, then `1`', '`1`, then `1`', '`0`, then `0`', '`1`, then `0`'], miss: ['', 'Without brackets, `!` flips rain only. Then && still needs cold.', '`!` flips the whole answer in the second line, from 0 to 1.', 'The two lines are the wrong way round.'] },
    },
    guard: {
      code: prog`
#include <stdio.h>

int main(void) {
    int x = 0;
    printf("%d\n", x != 0 && 10 / x >= 2);
    printf("still running\n");
    return 0;
}
`,
      out: '0\nstill running\n',
      ask: { options: ['`1`, then `still running`', '`0`, then `still running`', 'it crashes: division by zero'], miss: ['x is 0, so the first question already says no.', '', 'It would, with the sides swapped. The guard goes first.'] },
    },
    truthy: {
      code: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int zero = 0;
    int minus = -1;
    bool a = zero;
    bool b = minus;
    printf("%d\n", a);
    printf("%d\n", b);
    return 0;
}
`,
      out: '0\n1\n',
      ask: { options: ['`0`, then `0`', '`1`, then `0`', '`0`, then `1`', '`0`, then `-1`'], miss: ['-1 is not zero, so it counts as true.', 'It is the other way round: zero is the false one.', '', 'A bool keeps only 0 or 1. The -1 is gone.'], why: 'Zero is false. Every other number, negative ones too, is true, and bool stores true as 1.' },
    },
  },
  breaks: {
    spelling: {
      kind: 'compile',
      line: [5, 1],
      code: prog`
#include <stdio.h>

int main(void) {
    int marks = 72;
    bool passed = marks >= 40;
    printf("%d\n", passed);
    return 0;
}
`,
      shows: prog`
main.c: In function ‘main’:
main.c:5:5: error: unknown type name ‘bool’
    5 |     bool passed = marks >= 40;
      |     ^~~~
main.c:2:1: note: ‘bool’ is defined in header ‘<stdbool.h>’; did you forget to ‘#include <stdbool.h>’?
    1 | #include <stdio.h>
  +++ |+#include <stdbool.h>
    2 |`,
      match: 'error: unknown type name ‘bool’',
      why: 'In C17, bool comes from stdbool.h. Include it.',
      fix: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int marks = 72;
    bool passed = marks >= 40;
    printf("%d\n", passed);
    return 0;
}
`,
      out: '1\n',
    },
    assign: {
      kind: 'wrong',
      line: 6,
      code: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int x = 3;
    bool same = (x = 5);
    printf("%d\n", same);
    printf("x is %d\n", x);
    return 0;
}
`,
      shows: '1\nx is 5\n',
      why: 'One = stores 5 in x, and 5 counts as true. Two == ask.',
      fix: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int x = 3;
    bool same = (x == 5);
    printf("%d\n", same);
    printf("x is %d\n", x);
    return 0;
}
`,
      out: '0\nx is 3\n',
    },
    either: {
      kind: 'wrong',
      line: 6,
      code: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int day = 2;
    bool weekend = day == 6 || 7;
    printf("%d\n", weekend);
    return 0;
}
`,
      shows: '1\n',
      why: 'The right side is just 7, and 7 is not zero, so it is always true. Ask the full question twice.',
      fix: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int day = 2;
    bool weekend = day == 6 || day == 7;
    printf("%d\n", weekend);
    return 0;
}
`,
      out: '0\n',
    },
    order: {
      kind: 'runtime',
      line: 6,
      code: prog`
#include <stdio.h>

int main(void) {
    int x;
    if (scanf("%d", &x) != 1) return 1;
    printf("%d\n", 10 / x >= 2 && x != 0);
    return 0;
}
`,
      shows: 'Floating point exception (core dumped)',
      match: 'Floating point exception',
      why: 'The left side runs first. A guard on the right is too late.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int x;
    if (scanf("%d", &x) != 1) return 1;
    printf("%d\n", x != 0 && 10 / x >= 2);
    return 0;
}
`,
      out: '0\n',
    },
    truthy: {
      kind: 'wrong',
      line: 6,
      code: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    const char *name = "";
    bool typed = name;
    printf("%d\n", typed);
    return 0;
}
`,
      shows: '1\n',
      why: 'name is an address, and a real address is never zero. Look at the first character instead.',
      fix: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    const char *name = "";
    bool typed = name[0] != '\0';
    printf("%d\n", typed);
    return 0;
}
`,
      out: '0\n',
    },
  },
  arrange: {
    range: {
      before: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int youngest, oldest;
    if (scanf("%d %d", &youngest, &oldest) != 2) return 1;`,
      lines: [
        '    bool above = youngest {{>=|>}} 13;',
        '    bool below = oldest {{<=|<}} 19;',
        '    bool teens = above && below;',
        '    puts(teens ? "yes" : "no");',
      ],
      after: prog`
    return 0;
}
`,
      out: 'yes\n',
      free: [[0, 1]],
    },
    bonus: {
      before: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int marks;
    if (scanf("%d", &marks) != 1) return 1;`,
      lines: [
        '    marks = marks + 5;',
        '    bool passed = marks {{>=|>}} 40;',
        '    puts(passed ? "yes" : "no");',
      ],
      after: prog`
    return 0;
}
`,
      out: 'yes\n',
    },
  },
  makes: {
    pass: {
      starter: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int marks;
    if (scanf("%d", &marks) != 1) return 1;
    bool passed = false;   // change this
    puts(passed ? "yes" : "no");
    return 0;
}
`,
      idiom: '`bool` needs `<stdbool.h>` before C23. Older code keeps the answer in an `int`, as 0 or 1.',
    },
    leap: {
      starter: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int year;
    if (scanf("%d", &year) != 1) return 1;
    bool leap = year % 4 == 0;   // not the whole rule yet
    puts(leap ? "yes" : "no");
    return 0;
}
`,
      idiom: 'The C library has no ready-made test, so programs keep one small function, `is_leap(year)`.',
    },
    average: {
      starter: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int total, count;
    if (scanf("%d %d", &total, &count) != 2) return 1;
    bool good = total / count >= 40;   // unsafe when count is 0
    puts(good ? "yes" : "no");
    return 0;
}
`,
      idiom: 'Check first, then use: this order is everywhere in C, as in `i < n && a[i] > 0`.',
    },
    digits: {
      starter: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    bool two = n >= 10;
    puts(two ? "yes" : "no");
    return 0;
}
`,
      idiom: 'Often written as `10 <= n && n <= 99`. The short `10 <= n <= 99` compiles, but is always true.',
    },
    left: {
      starter: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int left;
    if (scanf("%d", &left) != 1) return 1;
    bool some = left != 0;
    puts(some ? "yes" : "no");
    return 0;
}
`,
      idiom: '`if (left)` is common in C, but it says yes to -1 too. `left > 0` says what you mean.',
    },
  },
}
export default pack
