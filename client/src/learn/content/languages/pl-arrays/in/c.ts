import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Arrays in C, and a list kept by hand: a block with room to spare and a count. Outputs are recorded from real runs. */
const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-arr-index': prog`
// a: the numbers in the picture   @start
printf("%d\n", a[i]);        // @where,read
// the next line                @after
`,
    'pl-arr-bounds': prog`
int a[5] = {3, 1, 4, 1, 5};  // @start
printf("%d\n", a[i]);        // @where,read
`,
    'pl-arr-insert': prog`
// xs: n items and one free place   @start
for (int j = n; j > at; j--) {
    xs[j] = xs[j - 1];             // @shift
}
xs[at] = 15;                       // @put
n++;                               // @after
`,
    'pl-arr-grow': prog`
int cap = 4, len = 0;              // @start
int *xs = malloc(4 * sizeof *xs);
for (int x = 1; x <= n; x++) {
    if (len == cap) {              // @full
        cap = cap * 2;             // @bigger
        // new block, copy, free:
        xs = realloc(xs,           // @copy,free
            cap * sizeof *xs);
    }
    xs[len++] = x;                 // @push
}
printf("%d\n", len);               // @after
`,
  },
  syntax: {
    fixed: [
      ['int', 'what every item is'],
      ' a',
      ['[5]', 'room for five, for ever'],
      ' = ',
      ['{3, 1, 4, 1, 5}', 'the values, in order'],
      ';\n',
      ['a[2]', 'the third item: positions start at 0'],
      ' = ',
      ['9', 'the 4 is replaced; nothing moves'],
      ';\nint n = ',
      ['sizeof a', 'the bytes of the whole row: 20'],
      ' / ',
      ['sizeof a[0]', 'the bytes of one item: 4, so n is 5'],
      ';',
    ],
    safe: [
      'if (',
      ['i >= 0', 'not below 0'],
      ' && ',
      ['i < n', 'and not past the last one'],
      ') {\n    ',
      ['printf("%d\\n", a[i]);', 'safe: the position exists'],
      '\n} else {\n    ',
      ['printf("no item %d\\n", i);', 'C never checks, so you did'],
      '\n}',
    ],
    ops: [
      ['int xs[100];', 'room for up to 100 items'],
      '\n',
      ['int n = 0;', 'how many are in use: none yet'],
      '\n',
      ['xs[n]', 'the first free place'],
      ' = 20;\n',
      ['n++;', 'one more item is in use'],
      '\n',
      ['n--;', 'the last one is out; it needs no clearing'],
    ],
    reserve: [
      'int *xs = ',
      ['malloc(', 'asks for a block of memory'],
      ['1000', 'how many items'],
      ' * ',
      ['sizeof *xs', 'the bytes of one item'],
      ');\nif (',
      ['xs == NULL', 'no block: there was not enough memory'],
      ') return 1;\n',
      ['free(xs);', 'give it back when you are done'],
    ],
  },
  bridge: {
    fixed: {
      code: 'int a[5] = {3, 1, 4, 1, 5};\na[2] = 9;\nprintf("%d\\n", 5);',
      rows: {
        make: { code: 'int a[] = {3, 1, 4, 1, 5};', look: 'int a[]', means: 'fixed' },
        zeros: { code: 'int a[5] = {0};', look: '{0}', note: 'Without the `= {0}`, the places hold leftovers.' },
        length: { code: 'sizeof a / sizeof a[0]', look: 'sizeof', note: 'Only where a was made. Keep the length in a variable.' },
        last: { code: 'a[n - 1]', look: 'n-1' },
        copy: { code: 'b = a;', look: '=', means: 'refused', note: 'Does not compile. Copy item by item, or with `memcpy`.' },
      },
    },
    safe: {
      code: 'if (i >= 0 && i < n) {\n    printf("%d\\n", a[i]);\n}',
      rows: {
        past: { code: 'a[5]', look: 'a[5]', means: 'unchecked', note: 'No check. You get whatever lies there, or a crash.' },
        minus: { code: 'a[-1]', look: 'a[-1]', means: 'unchecked', note: 'The same, one place before the start.' },
        checked: { code: 'if (i >= 0 && i < n)', look: '&&' },
      },
    },
    ops: {
      code: 'int xs[100];\nint n = 0;\nxs[n++] = 20;\nn--;',
      rows: {
        empty: { code: 'int xs[100], n = 0;', look: 'by hand', note: 'C has no list. A block and a count do the job.' },
        add: { code: 'xs[n++] = 20;', look: 'n++' },
        insert: { none: true, instead: 'Move the rest right with a loop, from the end. Then put 15 in.' },
        remove: { none: true, instead: 'Move the rest left with a loop. Then `n--`.' },
        pop: { code: 'n--;', look: 'n--' },
        value: { none: true, instead: 'Find it with a loop, then remove at that position.' },
      },
    },
    reserve: {
      code: 'int *xs = malloc(1000 * sizeof *xs);',
      rows: {
        see: { code: 'your own variable', look: 'own' },
        ask: { code: 'malloc(1000 * sizeof *xs)', look: 'malloc' },
        factor: { code: 'realloc(xs, …)', look: 'realloc', note: 'You choose the new size. It copies, and frees the old block.' },
      },
    },
  },
  labs: {
    change: {
      code: prog`
#include <stdio.h>

int main(void) {
    int a[5] = {3, 1, 4, 1, 5};
    int n = sizeof a / sizeof a[0];
    a[2] = 9;
    for (int i = 0; i < n; i++) {
        printf("%d ", a[i]);
    }
    printf("\nlength %d\n", n);
    printf("last %d\n", a[n - 1]);
    return 0;
}
`,
      out: '3 1 9 1 5 \nlength 5\nlast 5\n',
    },
    safe: {
      code: prog`
#include <stdio.h>

int main(void) {
    int a[5] = {3, 1, 4, 1, 5};
    int i;
    if (scanf("%d", &i) != 1) return 1;
    if (i >= 0 && i < 5) {
        printf("%d\n", a[i]);
    } else {
        printf("no item %d\n", i);
    }
    return 0;
}
`,
      out: 'no item 5\n',
    },
    follow: {
      code: prog`
#include <stdio.h>

int main(void) {
    int xs[10] = {10, 20, 30};
    int n = 3;
    for (int j = n; j > 1; j--) xs[j] = xs[j - 1];   // make room at 1
    xs[1] = 15;
    n++;
    for (int j = 0; j < n - 1; j++) xs[j] = xs[j + 1]; // close the gap at 0
    n--;
    xs[n++] = 40;                                    // add at the end
    for (int i = 0; i < n; i++) printf("%d\n", xs[i]);
    return 0;
}
`,
      out: '15\n20\n30\n40\n',
    },
    copies: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int *xs = NULL;
    int length = 0, capacity = 0, copied = 0;
    for (int x = 0; x < 10; x++) {
        if (length == capacity) {
            copied += length;            // everything moves
            capacity = capacity == 0 ? 1 : capacity * 2;
            int *bigger = realloc(xs, capacity * sizeof *xs);
            if (bigger == NULL) return 1;
            xs = bigger;
            printf("room for %d\n", capacity);
        }
        xs[length++] = x;
    }
    printf("copied %d\n", copied);
    free(xs);
    return 0;
}
`,
      out: 'room for 1\nroom for 2\nroom for 4\nroom for 8\nroom for 16\ncopied 15\n',
    },
  },
  breaks: {
    'from-one': {
      code: prog`
#include <stdio.h>

int main(void) {
    int a[5] = {3, 1, 4, 1, 5};
    int total = 0;
    for (int i = 1; i < 5; i++) {
        total += a[i];
    }
    printf("%d\n", total);
    return 0;
}
`,
      line: 6,
      kind: 'wrong',
      shows: '11\n',
      why: 'The count starts at 1, but the first item is at 0. The 3 was never added.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int a[5] = {3, 1, 4, 1, 5};
    int total = 0;
    for (int i = 0; i < 5; i++) {
        total += a[i];
    }
    printf("%d\n", total);
    return 0;
}
`,
      out: '14\n',
    },
    'too-far': {
      code: prog`
#include <stdio.h>

int main(void) {
    int a[6] = {3, 1, 4, 1, 5, 99};   // room for 6
    int n = 5;                        // only 5 are in use
    for (int i = 0; i <= n; i++) {
        printf("%d\n", a[i]);
    }
    return 0;
}
`,
      line: 6,
      kind: 'wrong',
      shows: '3\n1\n4\n1\n5\n99\n',
      why: 'The 99 is a leftover, and nothing warned you. One place further and even the block ends: then anything can happen.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int a[6] = {3, 1, 4, 1, 5, 99};
    int n = 5;
    for (int i = 0; i < n; i++) {
        printf("%d\n", a[i]);
    }
    return 0;
}
`,
      out: '3\n1\n4\n1\n5\n',
    },
    slip: {
      code: prog`
#include <stdio.h>

int main(void) {
    int xs[5] = {10, 20, 30, 40};
    int n = 4;
    for (int j = 1; j < n; j++) {
        xs[j + 1] = xs[j];            // make room at 1
    }
    xs[1] = 15;
    n++;
    for (int i = 0; i < n; i++) printf("%d\n", xs[i]);
    return 0;
}
`,
      line: [6, 7],
      kind: 'wrong',
      shows: '10\n15\n20\n20\n20\n',
      why: 'Going from the front, the 20 lands on the 30 before the 30 has moved. Then it is copied again and again.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int xs[5] = {10, 20, 30, 40};
    int n = 4;
    for (int j = n; j > 1; j--) {
        xs[j] = xs[j - 1];            // from the end
    }
    xs[1] = 15;
    n++;
    for (int i = 0; i < n; i++) printf("%d\n", xs[i]);
    return 0;
}
`,
      out: '10\n15\n20\n30\n40\n',
    },
    'one-more': {
      code: prog`
#include <stdio.h>

int main(void) {
    int length = 0, capacity = 1, copied = 0;
    for (int x = 0; x < 100; x++) {
        if (length == capacity) {
            copied += length;
            capacity += 1;
        }
        length++;
    }
    printf("copied %d\n", copied);
    return 0;
}
`,
      line: 8,
      kind: 'wrong',
      shows: 'copied 4950\n',
      why: 'The list is full again after every single item, so every new item moves all the others.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int length = 0, capacity = 1, copied = 0;
    for (int x = 0; x < 100; x++) {
        if (length == capacity) {
            copied += length;
            capacity *= 2;
        }
        length++;
    }
    printf("copied %d\n", copied);
    return 0;
}
`,
      out: 'copied 127\n',
    },
  },
  arrange: {
    swap: {
      before: '#include <stdio.h>\n\nint main(void) {\n    int a[5] = {3, 1, 4, 1, 5};',
      lines: ['    int keep = a[{{0|1}}];', '    a[0] = a[{{4|1}}];', '    a[4] = {{keep|a[0]}};'],
      after: '    printf("%d\\n", a[0]);\n    printf("%d\\n", a[4]);\n    return 0;\n}',
      out: '5\n3\n',
    },
    steps: {
      before: '#include <stdio.h>\n\nint main(void) {\n    int a[] = {5, 9, 2, 8, 100};\n    int n = 4;  // the 100 is not in use',
      lines: ['    for (int i = 0; i < {{n - 1|n}}; i++) {', '        int step = a[{{i + 1|i}}] - a[i];', '        printf("%d\\n", step);', '    }'],
      after: '    return 0;\n}',
      out: '4\n-7\n6\n',
    },
    pile: {
      before: '#include <stdio.h>\n\nint main(void) {\n    int xs[10], n = 0;',
      lines: ['    xs[n++] = 4;', '    xs[n++] = 8;', '    {{n--|n++}};', '    xs[n++] = 6;', '    for (int i = 0; i < n; i++) printf("%d\\n", xs[i]);'],
      after: '    return 0;\n}',
      out: '4\n6\n',
    },
    rule: {
      before: '#include <stdio.h>\n\nint main(void) {\n    int length = 0, capacity = 1;\n    for (int x = 0; x < 5; x++) {',
      lines: ['        if (length {{==|<}} capacity) {', '            capacity = capacity {{* 2|+ 2}};', '        }', '        length++;', '    }', '    printf("%d\\n", capacity);'],
      after: '    return 0;\n}',
      out: '8\n',
    },
  },
  makes: {
    backwards: { idiom: '`for (int i = n - 1; i >= 0; i--)` is the usual way. Keep i signed, or it never ends.', starter: '#include <stdio.h>\n\nint main(void) {\n    int xs[100];\n    int n = 0;\n    while (n < 100 && scanf("%d", &xs[n]) == 1) n++;\n\n    // xs holds n numbers: your code here\n}\n' },
    lookup: { idiom: 'Check first, then read: C never checks for you. `&&` stops at the first false.', starter: '#include <stdio.h>\n\nint main(void) {\n    int i;\n    if (scanf("%d", &i) != 1) return 1;\n    int xs[100];\n    int n = 0;\n    while (n < 100 && scanf("%d", &xs[n]) == 1) n++;\n\n    // xs holds n numbers: your code here\n}\n' },
    undo: { idiom: 'An array and a count make a stack: `kept[k++] = x` puts on, `--k` takes off.', starter: '#include <stdio.h>\n\nint main(void) {\n    int xs[100];\n    int n = 0;\n    while (n < 100 && scanf("%d", &xs[n]) == 1) n++;\n\n    // xs holds n numbers: your code here\n}\n' },
    room: { idiom: 'For huge n, test `capacity > INT_MAX / 2` before doubling, or it overflows.', starter: '#include <stdio.h>\n\nint main(void) {\n    int n;\n    if (scanf("%d", &n) != 1) return 1;\n\n    // your code here\n}\n' },
  },
  questions: {
    'ar-fix-second': { code: 'int a[3] = {3, 1, 4};\nint b[3];\nb = a;\nb[0] = 99;\nprintf("%d\\n", a[0]);', answer: 2, miss: ['That would be right after a copy. But `b = a` makes none.', 'a and b are two rows, and C does not let you put one name on the other.', ''], explain: 'C refuses to assign a whole array. Copy the items in a loop, or with `memcpy`.' },
    'ar-bnd-three': { answer: 3, miss: ['The last item is at position 2.', 'That would need a check, and nobody makes one.', 'There is no such value here.', ''], explain: 'C reads whatever lies behind the row. The language promises nothing about it.' },
    'ar-lst-add': { prompt: '`xs` is a block with room for 100, and `n` counts the items. Which line adds 40 at the end?', options: ['xs[n] = 40', 'xs[n++] = 40', 'xs[++n] = 40'], answer: 1, miss: ['The 40 is there, but n does not count it yet.', '', 'That leaves a gap: n went up before the 40 was put in.'], explain: 'Put it in the first free place, n, and then count one more.' },
  },
}
export default pack
