import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Reading input and printing output in C. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-io-streams': prog`
char name[50];   // @start
if (!fgets(name, sizeof name, stdin)) return 1;   // @read
name[strcspn(name, "\n")] = '\0';   // @read
printf("Hello, %s!\n", name);   // @write
`,
    'pl-io-lines': prog`
char a[50], b[50];   // @start
fgets(a, sizeof a, stdin);   // @first
a[strcspn(a, "\n")] = '\0';   // @trim
fgets(b, sizeof b, stdin);   // @second
b[strcspn(b, "\n")] = '\0';   // @trim2
printf("%s %s\n", b, a);   // @print
`,
    'pl-io-numbers': prog`
int a, b;   // @start
scanf("%d", &a);   // @a
scanf("%d", &b);   // @b
printf("%d\n", a + b);   // @print
`,
    'pl-io-width': prog`
printf("%4d\n", 7);   // @start,one
printf("%4d\n", 42);   // @two
printf("%4d\n", 365);   // @three,done
`,
    'pl-io-buffer': prog`
printf("1\n");  fflush(stdout);   // @slow1
printf("2\n");  fflush(stdout);   // @slow2
printf("3\n");  fflush(stdout);   // @slow3
printf("1\n");   // @fill1
printf("2\n");   // @fill2
printf("3\n");   // @fill3
return 0;   // @flush
`,
  },
  syntax: {
    'read-two': [
      'scanf(',
      ['"%d %d"', 'two whole numbers, with space between them'],
      ', ',
      ['&a, &b', 'where to put the first, and the second'],
      ')',
    ],
    'read-line': [
      ['char name[50];', 'room for 49 letters and the end mark'],
      '\n',
      ['fgets', 'reads one line'],
      '(',
      ['name', 'where to put it'],
      ', ',
      ['sizeof name', 'never more than fits'],
      ', ',
      ['stdin', 'from the input'],
      ')',
    ],
    trim: [
      's[',
      ['strcspn', 'finds the place of the line end'],
      '(s, ',
      ['"\\n"', 'the character to look for'],
      ')] = ',
      ['\'\\0\'', 'the text now ends here'],
    ],
    'read-int': [
      ['scanf', 'reads by a pattern'],
      '(',
      ['"%d"', 'skip spaces, then read a whole number'],
      ', ',
      ['&n', '& says where n lives, so scanf can fill it'],
      ')',
    ],
    width: [
      'printf("',
      ['%', 'a gap'],
      ['4', 'at least 4 places wide'],
      ['d', 'for a whole number'],
      '\\n", ',
      ['n', 'pushed to the right end'],
      ');',
    ],
    fast: [
      'printf("%d',
      ['\\n', 'the line end alone does not hurry anybody'],
      '", n);   ',
      ['/* fast already */', 'C collects output by itself'],
    ],
  },
  bridge: {
    streams: {
      code: 'fgets(s, sizeof s, stdin)\nputs("hi")\nfprintf(stderr, "note\\n")',
      rows: {
        line: { code: 'fgets(s, sizeof s, stdin)', look: 'fgets' },
        out: { code: 'puts("hi")', look: 'puts' },
        err: { code: 'fprintf(stderr, "note\\n")', look: 'stderr' },
      },
    },
    lines: {
      code: 'fgets(s, sizeof s, stdin)',
      rows: {
        kept: { code: 'fgets', look: 'fgets', means: 'kept', note: 'The line end stays: cut it off.' },
        trim: { code: 's[strcspn(s, "\\n")] = \'\\0\'', look: 'strcspn' },
        end: { code: 'NULL', look: 'NULL', note: 'What fgets gives when no line is left.' },
      },
    },
    numbers: {
      code: 'scanf("%d %d", &a, &b);',
      rows: {
        one: { code: 'scanf("%d", &n)', look: 'scanf' },
        two: { code: 'scanf("%d %d", &a, &b)', look: 'scanf' },
        bad: { code: '0', look: '0', note: 'scanf returns how many values it read.' },
        then: { code: 'scanf(" %49[^\\n]", s)', look: '" %49[^\\n]"', note: 'The space skips the line end left behind.' },
      },
    },
    printing: {
      code: 'printf("%d", n)\nprintf("%d %d\\n", a, b)\nprintf("%4d\\n", n);',
      rows: {
        stay: { code: 'printf("%d", n)', look: 'printf' },
        between: { code: 'printf("%d %d\\n", a, b)', look: 'printf', means: 'you', note: 'You write the space.' },
        width: { code: 'printf("%4d\\n", n);', look: '%4d' },
      },
    },
    fast: {
      code: 'printf("1\\n");\nreturn 0;',
      rows: {
        read: { code: 'scanf', look: 'scanf', note: 'Fast already.' },
        write: { code: 'printf', look: 'printf', note: 'Fast already.' },
        now: { code: 'fflush(stdout)', look: 'fflush' },
      },
    },
  },
  labs: {
    greet: {
      code: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char name[50];
    if (!fgets(name, sizeof name, stdin)) return 1;
    name[strcspn(name, "\n")] = '\0';
    printf("Hello, %s!\n", name);
    return 0;
}
`,
      out: 'Hello, Asha!\n',
    },
    swap: {
      code: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char a[50];
    if (!fgets(a, sizeof a, stdin)) return 1;
    a[strcspn(a, "\n")] = '\0';
    char b[50];
    if (!fgets(b, sizeof b, stdin)) return 1;
    b[strcspn(b, "\n")] = '\0';
    printf("%s %s\n", b, a);
    return 0;
}
`,
      out: 'Goa Pune\n',
    },
    add: {
      code: prog`
#include <stdio.h>

int main(void) {
    int a, b;
    if (scanf("%d %d", &a, &b) != 2) return 1;
    printf("%d\n", a + b);
    return 0;
}
`,
      out: '42\n',
    },
    brackets: {
      code: prog`
#include <stdio.h>

int main(void) {
    printf("[%4d]\n", 42);
    return 0;
}
`,
      out: '[  42]\n',
    },
    template: {
      code: prog`
#include <stdio.h>

int main(void) {
    long long a, b;
    if (scanf("%lld %lld", &a, &b) != 2) return 1;
    printf("%lld\n", a * b);
    return 0;
}
`,
      out: '35\n',
    },
  },
  breaks: {
    judge: {
      code: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    puts("Your name?");
    char name[50];
    if (!fgets(name, sizeof name, stdin)) return 1;
    name[strcspn(name, "\n")] = '\0';
    printf("Hello, %s!\n", name);
    return 0;
}
`,
      line: 5,
      kind: 'wrong',
      shows: 'Your name?\nHello, Asha!\n',
      why: 'A judge gives the input and compares everything you print. "Your name?" was not asked for, so the answer counts as wrong.',
      fix: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char name[50];
    if (!fgets(name, sizeof name, stdin)) return 1;
    name[strcspn(name, "\n")] = '\0';
    printf("Hello, %s!\n", name);
    return 0;
}
`,
      out: 'Hello, Asha!\n',
    },
    greeting: {
      code: prog`
#include <stdio.h>

int main(void) {
    char name[50];
    if (!fgets(name, sizeof name, stdin)) return 1;
    printf("Hello, %s!\n", name);
    return 0;
}
`,
      line: [5, 6],
      kind: 'wrong',
      shows: 'Hello, Asha Rao\n!\n',
      why: 'The line end was read too, so the ! landed on a new line. Cut it off.',
      fix: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char name[50];
    if (!fgets(name, sizeof name, stdin)) return 1;
    name[strcspn(name, "\n")] = '\0';
    printf("Hello, %s!\n", name);
    return 0;
}
`,
      out: 'Hello, Asha Rao!\n',
    },
    'text-sum': {
      code: prog`
#include <stdio.h>

int main(void) {
    char a, b;
    if (scanf("%c %c", &a, &b) != 2) return 1;
    printf("%d\n", a + b);
    return 0;
}
`,
      line: [4, 5],
      kind: 'wrong',
      shows: '105\n',
      why: '%c reads single characters, so their codes 52 and 53 were added. %d reads whole numbers.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int a, b;
    if (scanf("%d %d", &a, &b) != 2) return 1;
    printf("%d\n", a + b);
    return 0;
}
`,
      out: '9\n',
    },
    'one-space': {
      code: prog`
#include <stdio.h>

int main(void) {
    int a = 3;
    int b = 4;
    printf("%d" "%d\n", a, b);
    return 0;
}
`,
      line: 6,
      kind: 'wrong',
      shows: '34\n',
      why: 'Texts side by side are glued together, so the pattern is %d%d. Put a space inside it.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int a = 3;
    int b = 4;
    printf("%d %d\n", a, b);
    return 0;
}
`,
      out: '3 4\n',
    },
    flush: { none: true, instead: 'C hands over its output by itself when the program ends. Java and Go writers wait for you to say so.' },
  },
  arrange: {
    multiply: {
      before: '#include <stdio.h>\n\nint main(void) {\n    long long a = 0;\n    long long b = 0;',
      lines: [
        '    if (scanf("%lld %lld", &a, &b) != 2) return 1;',
        '    long long area = a {{*|+|-}} b;',
        '    printf("%lld\\n", area);',
      ],
      after: '    return 0;\n}',
      out: '42\n',
    },
    double: {
      before: '#include <stdio.h>\n\nint main(void) {\n    int n = 0;',
      lines: [
        '    if (scanf("%d", &n) != 1) return 1;',
        '    n = n * {{2|1|3}};',
        '    printf("%d\\n", n);',
      ],
      after: '    return 0;\n}',
      out: '42\n',
    },
  },
  makes: {
    welcome: {
      starter: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char city[50];
    if (!fgets(city, sizeof city, stdin)) return 1;
    city[strcspn(city, "\n")] = '\0';
    printf("%s\n", city);
    return 0;
}
`,
      idiom: '`fgets` with `sizeof` never writes past the array. That is why C programmers choose it.',
    },
    surname: {
      starter: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char first[50];
    if (!fgets(first, sizeof first, stdin)) return 1;
    first[strcspn(first, "\n")] = '\0';
    char last[50];
    if (!fgets(last, sizeof last, stdin)) return 1;
    last[strcspn(last, "\n")] = '\0';
    printf("%s %s\n", first, last);
    return 0;
}
`,
      idiom: 'Names such as `first` and `last` make the print line easy to check.',
    },
    area: {
      starter: prog`
#include <stdio.h>

int main(void) {
    int width = 3;
    int height = 4;
    printf("%d\n", width * height);
    return 0;
}
`,
      idiom: '`scanf` tells how many numbers it read. Checking that is a good habit.',
    },
    column: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads a, b and c.
    int a, b, c;
    scanf("%d %d %d", &a, &b, &c);

    printf("%d\n", a);
    printf("%d\n", b);
    printf("%d\n", c);
    return 0;
}
`,
      idiom: 'When the width can change, `%*d` takes it from a variable.',
    },
    three: {
      starter: prog`
#include <stdio.h>

int main(void) {
    long long a, b, c;
    if (scanf("%lld %lld %lld", &a, &b, &c) != 3) return 1;
    // print the sum the fast way
    return 0;
}
`,
      idiom: 'Nothing to add: `printf` collects by itself, and the end of `main` hands over.',
    },
  },
  questions: {
  },
}
export default pack
