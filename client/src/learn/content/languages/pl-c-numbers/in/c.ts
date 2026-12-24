import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* math.h, limits.h, strtol, time.h, rand. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-c-num-round': prog`
#include <math.h>
double x = {=x};           // @start
floor(x);                  // @floor
ceil(x);                   // @ceil
round(x);                  // @round
(int)x;                    // @cast
// x is still {=x}         @after
`,
    'pl-c-num-fit': prog`
#include <stdint.h>
long long v = {=v};        // @start
int8_t  a = v;             // @t0
int16_t b = v;             // @t1
int32_t c = v;             // @t2
int64_t d = v;             // @t3
// it compiles             @after
`,
    'pl-c-num-strtol': prog`
const char *s = "{=s}";    // @start
char *end;
long n = strtol(s, &end,
                10);       // @read,stop
if (end == s ||
    *end != '\0')
    puts("not a number");  // @bad
else
    printf("%ld\n", n);    // @good
`,
    'pl-c-num-time': prog`
long left = {=t};          // @start
int days = left / 86400;   // @days
left %= 86400;
int hours = left / 3600;   // @hours
left %= 3600;
int min = left / 60;       // @min
int sec = left % 60;       // @sec
// 1970 began at 0         @after
`,
    'pl-c-num-seed': prog`
int x;
void srand(int seed)
    { x = seed; }          // @seed
int rand(void) {
    x = (x * 5 + 3) % 16;  // @next
    return x;
}
// the real one is larger  @after
`,
  },
  syntax: {
    maths: [
      ['#include <math.h>', 'compile with -lm at the end'],
      '\n\ndouble r = ',
      ['sqrt(2.0)', '1.414…'],
      ', p = ',
      ['pow(1.08, 10)', '1.08 to the 10th'],
      ';\ndouble d = ',
      ['fabs(x)', 'without the minus, for a double'],
      ';\nlong n = ',
      ['lround(x)', 'the nearest whole number, as a long'],
      ';',
    ],
    limits: [
      '#include <limits.h>\n#include <stdint.h>\n\nint best = ',
      ['INT_MIN', 'the smallest int there is'],
      ';\n',
      ['int64_t', 'always exactly 64 bits'],
      ' big = 5000000000;\n',
      ['long long', 'at least 64 bits, and printed with %lld'],
      ' n = ',
      ['1LL', 'a 1 that is a long long'],
      ' << 40;\nif (',
      ['b > INT_MAX - a', 'ask first, then add'],
      ') …',
    ],
    parse: [
      'char *end;\nlong n = strtol(',
      ['s', 'the text'],
      ', ',
      ['&end', 'where it stopped comes back here'],
      ', ',
      ['10', 'the base: decimal'],
      ');\nif (',
      ['end == s', 'no digit at all'],
      ') …\nif (',
      ["*end != '\\0'", 'something was left'],
      ') …',
    ],
    time: [
      '#include <time.h>\n\n',
      ['time_t now = time(NULL);', 'seconds since 1970'],
      '\nstruct tm *t = ',
      ['localtime(&now)', 'taken apart, for where you are'],
      ';\nint year = ',
      ['t->tm_year + 1900', 'it counts from 1900'],
      ';\nint month = ',
      ['t->tm_mon + 1', 'January is 0'],
      ';\nchar s[40];\n',
      ['strftime(s, sizeof s, "%d %B %Y", t);', 'the date as a text'],
    ],
    random: [
      '#include <stdlib.h>\n#include <time.h>\n\n',
      ['srand(time(NULL));', 'once, at the start of main'],
      '\nint r = ',
      ['rand()', '0 to RAND_MAX'],
      ';\nint dice = r ',
      ['% 6', '0 to 5'],
      ' ',
      ['+ 1', '1 to 6'],
      ';',
    ],
  },
  bridge: {},
  labs: {
    paise: {
      code: prog`
#include <math.h>
#include <stdio.h>

int main(void) {
    double rupees = 0.29;
    int cut = (int)(rupees * 100);
    int near = (int)round(rupees * 100);
    printf("%d %d\n", cut, near);
    return 0;
}
`,
      out: '28 29\n',
    },
    wrap: {
      code: prog`
#include <stdint.h>
#include <stdio.h>

int main(void) {
    uint8_t x = 250;
    x += 10;
    printf("%d\n", x);
    return 0;
}
`,
      out: '4\n',
    },
    atoi: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    printf("%d\n", atoi("7up"));
    printf("%d\n", atoi("up7"));
    return 0;
}
`,
      out: '7\n0\n',
    },
    zero: {
      code: prog`
#include <stdio.h>
#include <time.h>

int main(void) {
    time_t zero = 0;
    struct tm *t = gmtime(&zero);
    printf("%d %d %d\n", t->tm_year, t->tm_mon, t->tm_mday);
    return 0;
}
`,
      out: '70 0 1\n',
    },
    twice: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    srand(7);
    int a = rand();
    srand(7);
    int b = rand();
    if (a == b) printf("equal\n");
    else printf("different\n");
    return 0;
}
`,
      out: 'equal\n',
    },
  },
  breaks: {
    abs: {
      code: prog`
#include <math.h>
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    double x = -2.5;
    double far = abs(x);
    printf("%.1f\n", far);
    return 0;
}
`,
      line: 7,
      kind: 'wrong',
      shows: '2.0\n',
      why: 'abs is for int, so −2.5 was cut to −2 on the way in. For a double it is fabs.',
      fix: prog`
#include <math.h>
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    double x = -2.5;
    double far = fabs(x);
    printf("%.1f\n", far);
    return 0;
}
`,
      out: '2.5\n',
    },
    factorial: {
      code: prog`
#include <stdio.h>

int main(void) {
    int f = 1;
    for (int i = 2; i <= 13; i++) f *= i;
    printf("%d\n", f);
    return 0;
}
`,
      line: 4,
      kind: 'wrong',
      shows: '1932053504\n',
      why: 'An int ends at 2147483647, and 6227020800 is more. A long long has room up to 9 × 10¹⁸.',
      fix: prog`
#include <stdio.h>

int main(void) {
    long long f = 1;
    for (int i = 2; i <= 13; i++) f *= i;
    printf("%lld\n", f);
    return 0;
}
`,
      out: '6227020800\n',
    },
    house: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    long n = strtol("010", NULL, 0);
    printf("%ld\n", n);
    return 0;
}
`,
      line: 5,
      kind: 'wrong',
      shows: '8\n',
      why: 'Base 0 means: guess it. A 0 in front stands for base 8, and 10 in base 8 is 8. Say 10 for decimal.',
      fix: prog`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    long n = strtol("010", NULL, 10);
    printf("%ld\n", n);
    return 0;
}
`,
      out: '10\n',
    },
    republic: {
      code: prog`
#include <stdio.h>
#include <time.h>

int main(void) {
    time_t when = 1800921600;    // 26 January 2027
    struct tm *t = gmtime(&when);
    printf("%d/%d/%d\n", t->tm_mday, t->tm_mon, t->tm_year);
    return 0;
}
`,
      line: 7,
      kind: 'wrong',
      shows: '26/0/127\n',
      why: 'The struct counts months from 0 and years from 1900. Add 1, and add 1900.',
      fix: prog`
#include <stdio.h>
#include <time.h>

int main(void) {
    time_t when = 1800921600;    // 26 January 2027
    struct tm *t = gmtime(&when);
    printf("%d/%d/%d\n", t->tm_mday, t->tm_mon + 1, t->tm_year + 1900);
    return 0;
}
`,
      out: '26/1/2027\n',
    },
    dice: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int low = 100, high = 0;
    srand(42);
    for (int i = 0; i < 1000; i++) {
        int dice = rand() % 6;
        if (dice < low) low = dice;
        if (dice > high) high = dice;
    }
    printf("%d to %d\n", low, high);
    return 0;
}
`,
      line: 8,
      kind: 'wrong',
      shows: '0 to 5\n',
      why: 'The rest of a division by 6 is 0 to 5. Add 1 to get 1 to 6.',
      fix: prog`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int low = 100, high = 0;
    srand(42);
    for (int i = 0; i < 1000; i++) {
        int dice = rand() % 6 + 1;
        if (dice < low) low = dice;
        if (dice > high) high = dice;
    }
    printf("%d to %d\n", low, high);
    return 0;
}
`,
      out: '1 to 6\n',
    },
  },
  arrange: {
    smallest: {
      before: '#include <limits.h>\n#include <stdio.h>\n\nint main(void) {\n    int xs[] = {40, 12, 35};',
      lines: ['    int best = {{INT_MAX|0}};', '    for (int i = 0; i < 3; i++) {', '        if (xs[i] {{<|>}} best)', '            best = xs[i];', '    }', '    printf("%d\\n", best);'],
      after: '    return 0;\n}',
      out: '12\n',
    },
    pretty: {
      before: '#include <stdio.h>\n#include <time.h>\n\nint main(void) {\n    char s[40];',
      lines: ['    time_t when = 0;', '    struct tm *t = {{gmtime(&when)|time(NULL)}};', '    strftime(s, sizeof s, "%d {{%B|%b}} %Y", t);', '    printf("%s\\n", s);'],
      after: '    return 0;\n}',
      out: '01 January 1970\n',
    },
    coin: {
      before: '#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    int heads = 0;',
      lines: ['    srand(5);', '    for (int i = 0; i < 1000; i++) {', '        if (rand() % {{2|3}} == 0)', '            heads++;', '    }', '    if (heads {{>|<}} 450 && heads < 550) printf("fair\\n");'],
      after: '    return 0;\n}',
      out: 'fair\n',
    },
  },
  makes: {
    buses: {
      starter: prog`
#include <math.h>
#include <stdio.h>

int main(void) {
    int children, seats;
    if (scanf("%d %d", &children, &seats) != 2) return 1;
    int buses = 0;
    // your code here
    printf("%d\n", buses);
    return 0;
}
`,
      idiom: 'Without doubles: `(children + seats - 1) / seats`.',
    },
    'safe-add': {
      starter: prog`
#include <limits.h>
#include <stdio.h>

int main(void) {
    int a, b;
    if (scanf("%d %d", &a, &b) != 2) return 1;
    // your code here
    return 0;
}
`,
      idiom: 'If you may use a larger type, add as `long long` and compare with INT_MAX.',
    },
    whole: {
      starter: prog`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    char s[50];
    if (scanf("%49s", s) != 1) return 1;
    // your code here
    return 0;
}
`,
      idiom: 'Put it into a function `bool to_int(const char *s, int *out)`, and use it for all input.',
    },
    weekday: {
      starter: prog`
#include <stdio.h>
#include <time.h>

int main(void) {
    const char *names[] = {"Sunday", "Monday", "Tuesday", "Wednesday",
                           "Thursday", "Friday", "Saturday"};
    int d, m, y;
    if (scanf("%d %d %d", &d, &m, &y) != 3) return 1;
    // your code here
    printf("%s\n", names[0]);
    return 0;
}
`,
      idiom: 'Set the hour to 12. Then no change to summer time can push the date to another day.',
    },
    range: {
      starter: prog`
#include <stdio.h>

int pick(int r, int lo, int hi) {
    // your code here
    return r + lo * 0 + hi * 0;
}

int main(void) {
    int r, lo, hi;
    if (scanf("%d %d %d", &r, &lo, &hi) != 3) return 1;
    printf("%d\n", pick(r, lo, hi));
    return 0;
}
`,
      idiom: 'In your program: `pick(rand(), 1, 6)`.',
    },
  },
}
export default pack
