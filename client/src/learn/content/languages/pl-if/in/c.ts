import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/** if, else and switch, in C. */
const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-if-gate': prog`
if (marks >= 40) {   // @start,ask
  printf("pass\n");   // @yes,!no
} else {   // @!yes
  printf("fail\n");   // @no,!yes
}
printf("done\n");   // @after
`,
    'pl-if-ladder': prog`
if (marks >= 90) {   // @start,t0
  printf("A\n");   // @y0
} else if (marks >= 75) {   // @t1,!y0
  printf("B\n");   // @y1,!y0
} else if (marks >= 60) {   // @t2,!y0,!y1
  printf("C\n");   // @y2,!y0,!y1
} else if (marks >= 40) {   // @t3,!y0,!y1,!y2
  printf("D\n");   // @y3,!y0,!y1,!y2
} else {   // @!y0,!y1,!y2,!y3
  printf("F\n");   // @y4,!y0,!y1,!y2,!y3
}
`,
    'pl-if-nested': prog`
if (ticket == 1) {   // @start,q1
  if (age >= 18) {   // @q2,!buy
    printf("come in\n");   // @in,!young,!buy
  } else {   // @!in,!buy
    printf("too young\n");   // @young,!in,!buy
  }
} else {   // @!in,!young
  printf("buy a ticket\n");   // @buy,!in,!young
}
`,
    'pl-if-jump': prog`
switch (place) {                  // @start,jump
case 1: puts("gold"); break;   // @l0
case 2: puts("silver");          // @l1
case 3: puts("bronze"); break; // @l2
default: puts("thanks");     // @l3
}                                 // @end
`,
    'pl-if-choose': prog`
int bigger = a > b ? a : b;       // @start,fill,answer,pick
`,
  },
  syntax: {
    if: [['if', 'what follows runs only on a yes'], ' ', ['(marks >= 40)', 'the question, always in ( )'], ' ', ['{ … }', 'the yes block'], ' ', ['else', 'otherwise, on a no'], ' ', ['{ … }', 'the no block']],
    chain: [['}', 'ends the block before'], ' ', ['else if', 'asked only when every answer above was no'], ' ', ['(marks >= 40)', 'the next question'], ' ', ['{', 'its block starts']],
    case: [['case 2:', 'jump here when the value is 2'], ' ', ['puts("silver");', 'what to do'], ' ', ['break;', 'leave the switch; without it the next case runs too']],
    choose: [['count == 1', 'the question'], ' ', ['?', 'is it true?'], ' ', ['"item"', 'the value on a yes'], ' ', [':', 'otherwise'], ' ', ['"items"', 'the value on a no']],
    both: ['if (', ['ticket == 1', 'the outer question'], ' ', ['&&', 'two ifs, one inside the other, in one'], ' ', ['age >= 18', 'the inner question'], ') {'],
  },
  bridge: {
    if: {
      code: prog`
if (marks >= 40) {
    printf("pass\n");
} else {
    printf("fail\n");
}`,
      rows: {
        question: { code: 'if (marks >= 40)', look: 'if (c)' },
        block: { code: '{ … }', look: '{}', means: 'optional', note: 'May be left out for one line. Better not to.' },
        what: { code: 'if (3)', look: 'if (3)', note: 'A number is accepted; anything but 0 is a yes.' },
      },
    },
    chain: {
      code: prog`
if (marks >= 75) {
    printf("B\n");
} else if (marks >= 40) {
    printf("D\n");
} else {
    printf("F\n");
}`,
      rows: {
        next: { code: 'else if', look: 'else if' },
        last: { code: 'else', look: 'else' },
      },
    },
    switch: {
      code: prog`
switch (day) {
case 6:
case 7:
    printf("weekend\n");
    break;
default:
    printf("weekday\n");
}`,
      rows: {
        word: { code: 'switch (day)', look: 'switch (x)' },
        many: { code: 'case 6: case 7:', look: 'stacked' },
        end: { code: 'case 1: … break;', look: 'case 1: …', means: 'runs on', note: 'Without break it runs on into the next case.' },
        other: { code: 'default:', look: 'default:' },
      },
    },
    choose: {
      code: 'const char *word = count == 1 ? "item" : "items";',
      rows: {
        pick: { code: 'c ? a : b', look: '?:' },
      },
    },
    nested: {
      code: prog`
if (ticket == 1) {
    if (age >= 18) {
        printf("come in\n");
    }
}`,
      rows: {
        flat: { code: 'ticket == 1 && age >= 18', look: '&&', note: 'The same as the two ifs, when neither has an else.' },
        belongs: { code: 'else', look: 'else', means: 'nearest', note: 'Without { } it belongs to the nearest if.' },
      },
    },
  },
  labs: {
    branch: {
      code: prog`
#include <stdio.h>

int main(void) {
    int marks = 35;
    if (marks >= 40) {
        printf("pass\n");
    } else {
        printf("fail\n");
        printf("needs %d more\n", 40 - marks);
    }
    printf("done\n");
    return 0;
}
`,
      out: 'fail\nneeds 5 more\ndone\n',
    },
    order: {
      code: prog`
#include <stdio.h>

int main(void) {
    int marks = 82;
    if (marks >= 40) {
        printf("D\n");
    } else if (marks >= 60) {
        printf("C\n");
    } else if (marks >= 75) {
        printf("B\n");
    } else {
        printf("F\n");
    }
    return 0;
}
`,
      out: 'D\n',
    },
    days: {
      code: prog`
#include <stdio.h>

int main(void) {
    int day = 6;
    switch (day) {
    case 6:
    case 7:
        printf("weekend\n");
        break;
    default:
        printf("weekday\n");
    }
    return 0;
}
`,
      out: 'weekend\n',
      ask: { why: '6 and 7 share one block, and the break after it leaves the switch.' },
    },
    plural: {
      code: prog`
#include <stdio.h>

int main(void) {
    int count = 0;
    const char *word = count == 1 ? "item" : "items";
    printf("%d %s\n", count, word);
    return 0;
}
`,
      out: '0 items\n',
    },
    nested: {
      code: prog`
#include <stdio.h>

int main(void) {
    int ticket = 1;
    int age = 12;
    if (ticket == 1) {
        if (age >= 18) {
            printf("come in\n");
        } else {
            printf("too young\n");
        }
    } else {
        printf("buy a ticket\n");
    }
    return 0;
}
`,
      out: 'too young\n',
    },
  },
  breaks: {
    block: {
      kind: 'wrong',
      line: [5, 7],
      code: prog`
#include <stdio.h>

int main(void) {
    int marks = 72;
    if (marks < 40)
        printf("fail\n");
        printf("try again\n");
    printf("done\n");
    return 0;
}
`,
      shows: 'try again\ndone\n',
      why: 'Only the first line after the if belongs to it. The next one always runs, whatever the spaces suggest.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int marks = 72;
    if (marks < 40) {
        printf("fail\n");
        printf("try again\n");
    }
    printf("done\n");
    return 0;
}
`,
      out: 'done\n',
    },
    separate: {
      kind: 'wrong',
      line: [8, 11],
      code: prog`
#include <stdio.h>

int main(void) {
    int marks = 82;
    if (marks >= 75) {
        printf("B\n");
    }
    if (marks >= 60) {
        printf("C\n");
    }
    if (marks >= 40) {
        printf("D\n");
    }
    return 0;
}
`,
      shows: 'B\nC\nD\n',
      why: 'Three separate ifs are three separate questions, and 82 says yes to all of them. else if asks only after a no.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int marks = 82;
    if (marks >= 75) {
        printf("B\n");
    } else if (marks >= 60) {
        printf("C\n");
    } else if (marks >= 40) {
        printf("D\n");
    }
    return 0;
}
`,
      out: 'B\n',
    },
    stop: {
      kind: 'wrong',
      line: [10, 11],
      code: prog`
#include <stdio.h>

int main(void) {
    int place = 2;
    switch (place) {
    case 1:
        printf("gold\n");
        break;
    case 2:
        printf("silver\n");
    case 3:
        printf("bronze\n");
        break;
    default:
        printf("thank you\n");
    }
    return 0;
}
`,
      shows: 'silver\nbronze\n',
      why: 'A case runs on into the next one until a break stops it.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int place = 2;
    switch (place) {
    case 1:
        printf("gold\n");
        break;
    case 2:
        printf("silver\n");
        break;
    case 3:
        printf("bronze\n");
        break;
    default:
        printf("thank you\n");
    }
    return 0;
}
`,
      out: 'silver\n',
    },
    half: {
      kind: 'compile',
      line: 5,
      code: prog`
#include <stdio.h>

int main(void) {
    int count = 1;
    const char *word = count == 1 ? "item";
    printf("%d %s\n", count, word);
    return 0;
}
`,
      shows: prog`
main.c: In function ‘main’:
main.c:5:43: error: expected ‘:’ before ‘;’ token
    5 |     const char *word = count == 1 ? "item";
      |                                           ^
      |                                           :`,
      match: 'expected ‘:’ before ‘;’ token',
      why: 'The choice needs both values: what if the answer is no?',
      fix: prog`
#include <stdio.h>

int main(void) {
    int count = 1;
    const char *word = count == 1 ? "item" : "items";
    printf("%d %s\n", count, word);
    return 0;
}
`,
      out: '1 item\n',
    },
    dangling: {
      kind: 'wrong',
      line: [6, 9],
      code: prog`
#include <stdio.h>

int main(void) {
    int ticket = 1;
    int age = 12;
    if (ticket == 1)
        if (age >= 18)
            printf("come in\n");
    else
        printf("buy a ticket\n");
    printf("done\n");
    return 0;
}
`,
      shows: 'buy a ticket\ndone\n',
      why: 'An else belongs to the nearest if, however it is indented. Braces put it where you mean it.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int ticket = 1;
    int age = 12;
    if (ticket == 1) {
        if (age >= 18) {
            printf("come in\n");
        }
    } else {
        printf("buy a ticket\n");
    }
    printf("done\n");
    return 0;
}
`,
      out: 'done\n',
    },
  },
  arrange: {
    grades: {
      before: prog`
#include <stdio.h>

int main(void) {
    int marks;
    if (scanf("%d", &marks) != 1) return 1;`,
      lines: [
        '    if (marks >= 75) {',
        '        printf("B\\n");',
        '    } else if (marks {{>=|>}} 40) {',
        '        printf("D\\n");',
        '    } else {',
        '        printf("F\\n");',
      ],
      after: prog`
    }
    return 0;
}
`,
      out: 'D\n',
    },
    price: {
      before: prog`
#include <stdio.h>

int main(void) {
    int age;
    if (scanf("%d", &age) != 1) return 1;`,
      lines: [
        '    int price = 20;',
        '    if (age {{<|<=}} 5) {',
        '        price = 0;',
        '    }',
        '    printf("%d\\n", price);',
      ],
      after: prog`
    return 0;
}
`,
      out: '20\n',
    },
  },
  makes: {
    result: {
      starter: prog`
#include <stdio.h>

int main(void) {
    int marks;
    if (scanf("%d", &marks) != 1) return 1;
    // add the other half
    if (marks >= 40) {
        printf("pass\n");
    }
    return 0;
}
`,
      idiom: 'Give the 40 a name at the top: `#define PASS_MARK 40`.',
    },
    fare: {
      starter: prog`
#include <stdio.h>

int main(void) {
    int age;
    if (scanf("%d", &age) != 1) return 1;
    if (age < 5) {
        printf("0\n");
    } else {
        printf("20\n");
    }
    return 0;
}
`,
      idiom: '`} else if (age < 18) {` on one line keeps the chain flat, however long it gets.',
    },
    days: {
      starter: prog`
#include <stdio.h>

int main(void) {
    int day;
    if (scanf("%d", &day) != 1) return 1;
    switch (day) {
    case 7:
        printf("weekend\n");
        break;
    default:
        printf("weekday\n");
    }
    return 0;
}
`,
      idiom: 'C has no short form for 1 to 5. GCC accepts `case 1 ... 5:`, but it is not standard C.',
    },
    bigger: {
      starter: prog`
#include <stdio.h>

int main(void) {
    int a, b;
    if (scanf("%d %d", &a, &b) != 2) return 1;
    int bigger = a;   // not always
    printf("%d\n", bigger);
    return 0;
}
`,
      idiom: 'C has no ready-made one for whole numbers, so `a > b ? a : b` is what you will meet.',
    },
    door: {
      starter: prog`
#include <stdio.h>

int main(void) {
    int ticket, age;
    if (scanf("%d %d", &ticket, &age) != 2) return 1;
    if (ticket == 1 && age >= 18) {
        printf("come in\n");
    } else {
        printf("buy a ticket\n");
    }
    return 0;
}
`,
      idiom: 'Often written flat, special cases first: `if (ticket != 1)`, `else if (age < 18)`, `else`.',
    },
  },
}
export default pack
