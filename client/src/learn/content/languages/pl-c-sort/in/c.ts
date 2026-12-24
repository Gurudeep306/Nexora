import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Sorting and searching with the C library. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-c-srt-fp': prog`
int add(int a, int b)
    { return a + b; }
int mul(int a, int b)
    { return a * b; }      // @start

int (*op)(int, int) = add; // @add
printf("%d\n", op({=a}, {=b})); // @call
op = mul;                  // @mul
printf("%d\n", op({=a}, {=b})); // @again
// op held two functions   @after
`,
    'pl-c-srt-cmp': prog`
int cmp(const void *a,
        const void *b) {   // @start
    int x = *(const int *)a;
    int y = *(const int *)b; // @look
    return (x > y)
         - (x < y);        // @say
}
// xs is as it was         @after
`,
    'pl-c-srt-qsort': prog`
int cmp(const void *a,
        const void *b) {
    int x = *(const int *)a;
    int y = *(const int *)b;
    return (x > y)
         - (x < y);        // @ask
}

qsort(xs, n,               // @start
      sizeof xs[0],
      cmp);                // @move,end
// xs is sorted            @after
`,
    'pl-c-srt-keys': prog`
int cmp(const void *a,
        const void *b) {
    const Student *p = a;
    const Student *q = b;
    if (p->marks != q->marks) // @marks
        return q->marks
             - p->marks;
    return strcmp(p->name, // @names
                  q->name);
}

qsort(s, n, sizeof s[0],   // @start
      cmp);                // @move,after
`,
    'pl-c-srt-bsearch': prog`
int key = {=key};             // @start
int *p = bsearch(&key,
    xs, n, sizeof xs[0],
    cmp);                  // @ask
if (p != NULL)
    printf("at %d\n",
        (int)(p - xs));    // @found
else
    puts("not there");     // @none
`,
  },
  syntax: {
    functions: [
      ['int', 'what it hands back'],
      ' (',
      ['*op', 'op is a pointer; the brackets are needed'],
      ')',
      ['(int, int)', 'what it is given'],
      ' = ',
      ['add', 'the name alone: its address'],
      ';\nint r = ',
      ['op(3, 4)', 'call what op points to'],
      ';\n\nint count(int xs[], int n, ',
      ['int (*test)(int)', 'a parameter that is a function'],
      ');\ncount(xs, n, is_even);',
    ],
    compare: [
      'int cmp(',
      ['const void *a', 'the address of one item, of no known type'],
      ', const void *b) {\n    int x = *',
      ['(const int *)a', 'you know: it is an int'],
      ';\n    int y = *(const int *)b;\n    return ',
      ['(x > y)', '1 or 0'],
      ' - ',
      ['(x < y)', '1 or 0'],
      ';\n}',
    ],
    qsort: [
      '#include <stdlib.h>\n\nqsort(',
      ['xs', 'where it starts'],
      ', ',
      ['n', 'how many items'],
      ', ',
      ['sizeof xs[0]', 'bytes of one item'],
      ', ',
      ['cmp', 'your function, without brackets'],
      ');',
    ],
    records: [
      'int cmp(const void *a, const void *b) {\n    ',
      ['const Student *p = a', 'a void pointer needs no cast in C'],
      ', *q = b;\n    if (p->marks != q->marks)\n        return ',
      ['q->marks - p->marks', 'highest first; safe, marks are small'],
      ';\n    return ',
      ['strcmp(p->name, q->name)', 'a tie: the names decide'],
      ';\n}\n\n// for const char *words[]\nreturn strcmp(',
      ['*(const char *const *)a', 'a points to a pointer'],
      ',\n              *(const char *const *)b);',
    ],
    search: [
      'int *p = bsearch(',
      ['&key', 'the address of what you look for'],
      ', xs, n,\n                 sizeof xs[0], ',
      ['cmp', 'the one it was sorted with'],
      ');\nif (',
      ['p == NULL', 'not there'],
      ') …\nint place = ',
      ['p - xs', 'how many items from the start'],
      ';',
    ],
  },
  bridge: {},
  labs: {
    table: {
      code: prog`
#include <stdio.h>

int add(int a, int b) { return a + b; }
int sub(int a, int b) { return a - b; }
int mul(int a, int b) { return a * b; }

int main(void) {
    int (*ops[])(int, int) = {add, sub, mul};
    printf("%d\n", ops[2](6, 3));
    return 0;
}
`,
      out: '18\n',
    },
    signs: {
      code: prog`
#include <stdio.h>

int cmp(const void *a, const void *b) {
    int x = *(const int *)a;
    int y = *(const int *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int three = 3, five = 5, seven = 7;
    printf("%d %d %d\n", cmp(&three, &seven), cmp(&five, &five), cmp(&seven, &three));
    return 0;
}
`,
      out: '-1 0 1\n',
    },
    'only-three': {
      code: prog`
#include <stdio.h>
#include <stdlib.h>

int cmp(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int xs[] = {9, 7, 5, 3, 1};
    qsort(xs, 3, sizeof xs[0], cmp);
    for (int i = 0; i < 5; i++) printf("%d ", xs[i]);
    printf("\n");
    return 0;
}
`,
      out: '5 7 9 3 1 \n',
    },
    words: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int cmp(const void *a, const void *b) {
    return strcmp(*(const char *const *)a, *(const char *const *)b);
}

int main(void) {
    const char *w[] = {"tea", "Rice", "milk"};
    qsort(w, 3, sizeof w[0], cmp);
    printf("%s %s %s\n", w[0], w[1], w[2]);
    return 0;
}
`,
      out: 'Rice milk tea\n',
    },
    million: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>

int calls = 0;

int cmp(const void *a, const void *b) {
    calls++;
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}

int main(void) {
    static int xs[1000000];
    for (int i = 0; i < 1000000; i++) xs[i] = 2 * i;

    int key = 1234;
    int *p = bsearch(&key, xs, 1000000, sizeof xs[0], cmp);
    if (p != NULL) printf("found after %d calls\n", calls);
    return 0;
}
`,
      out: 'found after 20 calls\n',
    },
  },
  breaks: {
    evens: {
      code: prog`
#include <stdio.h>

int is_even(int x) { return x % 2 == 0; }

int main(void) {
    int count = 0;
    for (int i = 1; i <= 4; i++) {
        if (is_even) count++;
    }
    printf("%d\n", count);
    return 0;
}
`,
      line: 8,
      kind: 'wrong',
      shows: '4\n',
      why: 'is_even without brackets is the address of the function, and that is never 0. So the if is always true.',
      fix: prog`
#include <stdio.h>

int is_even(int x) { return x % 2 == 0; }

int main(void) {
    int count = 0;
    for (int i = 1; i <= 4; i++) {
        if (is_even(i)) count++;
    }
    printf("%d\n", count);
    return 0;
}
`,
      out: '2\n',
    },
    minus: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>

int cmp(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return x - y;
}

int main(void) {
    int xs[] = {2000000000, 5, -2000000000};
    qsort(xs, 3, sizeof xs[0], cmp);
    for (int i = 0; i < 3; i++) printf("%d\n", xs[i]);
    return 0;
}
`,
      line: 6,
      kind: 'wrong',
      shows: '2000000000\n-2000000000\n5\n',
      why: 'The difference is four billion, and that does not fit into an int. The sign comes out wrong.',
      fix: prog`
#include <stdio.h>
#include <stdlib.h>

int cmp(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int xs[] = {2000000000, 5, -2000000000};
    qsort(xs, 3, sizeof xs[0], cmp);
    for (int i = 0; i < 3; i++) printf("%d\n", xs[i]);
    return 0;
}
`,
      out: '-2000000000\n5\n2000000000\n',
    },
    inside: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>

int cmp(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}

void sort(int xs[], int n) {
    qsort(xs, sizeof xs / sizeof xs[0], sizeof xs[0], cmp);
    for (int i = 0; i < n; i++) printf("%d ", xs[i]);
    printf("\n");
}

int main(void) {
    int xs[] = {6, 5, 4, 3, 2, 1};
    sort(xs, 6);
    return 0;
}
`,
      line: 10,
      kind: 'wrong',
      shows: '5 6 4 3 2 1 \n',
      why: 'In a function, xs is only a pointer: 8 bytes, and 8 / 4 is 2. So two items were sorted. Use n.',
      fix: prog`
#include <stdio.h>
#include <stdlib.h>

int cmp(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}

void sort(int xs[], int n) {
    qsort(xs, n, sizeof xs[0], cmp);
    for (int i = 0; i < n; i++) printf("%d ", xs[i]);
    printf("\n");
}

int main(void) {
    int xs[] = {6, 5, 4, 3, 2, 1};
    sort(xs, 6);
    return 0;
}
`,
      out: '1 2 3 4 5 6 \n',
    },
    'one-star': {
      code: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int cmp(const void *a, const void *b) {
    return strcmp(a, b);
}

int main(void) {
    const char *w[] = {"tea", "milk", "idli"};
    qsort(w, 3, sizeof w[0], cmp);
    printf("%s %s %s\n", w[0], w[1], w[2]);
    return 0;
}
`,
      line: 6,
      kind: 'wrong',
      shows: 'tea milk idli\n',
      why: 'a is the address of a pointer. So strcmp compared the bytes of two addresses, not two words.',
      fix: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int cmp(const void *a, const void *b) {
    return strcmp(*(const char *const *)a, *(const char *const *)b);
}

int main(void) {
    const char *w[] = {"tea", "milk", "idli"};
    qsort(w, 3, sizeof w[0], cmp);
    printf("%s %s %s\n", w[0], w[1], w[2]);
    return 0;
}
`,
      out: 'idli milk tea\n',
    },
    shelf: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>

int cmp(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int xs[] = {40, 10, 30, 20, 50}, key = 40;
    int *p = bsearch(&key, xs, 5, sizeof xs[0], cmp);
    if (p != NULL) printf("found\n");
    else printf("not there\n");
    return 0;
}
`,
      line: 10,
      missing: true,
      kind: 'wrong',
      shows: 'not there\n',
      why: 'bsearch looked at 30, went right, and never saw the 40 on the left. Sort before you search.',
      fix: prog`
#include <stdio.h>
#include <stdlib.h>

int cmp(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int xs[] = {40, 10, 30, 20, 50}, key = 40;
    qsort(xs, 5, sizeof xs[0], cmp);
    int *p = bsearch(&key, xs, 5, sizeof xs[0], cmp);
    if (p != NULL) printf("found\n");
    else printf("not there\n");
    return 0;
}
`,
      out: 'found\n',
    },
  },
  arrange: {
    best: {
      before: prog`
#include <stdio.h>

int cmp(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int xs[] = {4, 9, 2};
`,
      lines: ['    int best = xs[0];', '    for (int i = 1; i < 3; i++) {', '        if (cmp(&xs[i], &best) {{>|<}} 0)', '            best = {{xs[i]|i}};', '    }', '    printf("%d\\n", best);'],
      after: '    return 0;\n}',
      out: '9\n',
    },
    doubles: {
      before: '#include <stdio.h>\n#include <stdlib.h>\n',
      lines: ['int cmp(const void *a, const void *b) {', '    double x = *(const {{double|int}} *)a, y = *(const double *)b;', '    return (x > y) - (x < y);', '}'],
      after: prog`

int main(void) {
    double xs[] = {12.0, 0.5, 9.9};
    qsort(xs, 3, sizeof xs[0], cmp);
    printf("%.1f %.1f %.1f\n", xs[0], xs[1], xs[2]);
    return 0;
}
`,
      out: '0.5 9.9 12.0\n',
    },
  },
  makes: {
    'count-if': {
      starter: prog`
#include <stdio.h>

int is_even(int x) { return x % 2 == 0; }
int is_big(int x) { return x > 10; }

int count(int xs[], int n, int (*test)(int)) {
    // your code here
    return xs && n && test;
}

int main(void) {
    int xs[100], n = 0;
    while (n < 100 && scanf("%d", &xs[n]) == 1) n++;
    printf("even %d\n", count(xs, n, is_even));
    printf("big %d\n", count(xs, n, is_big));
    return 0;
}
`,
      idiom: '`found += test(xs[i])` works only if test gives exactly 0 or 1. With `if`, any number will do.',
    },
    'even-first': {
      starter: prog`
#include <stdio.h>
#include <stdlib.h>

int cmp(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    // your code here
    return x * 0 + y * 0;
}

int main(void) {
    int xs[100], n = 0;
    while (n < 100 && scanf("%d", &xs[n]) == 1) n++;
    qsort(xs, n, sizeof xs[0], cmp);
    for (int i = 0; i < n; i++) printf("%s%d", i ? " " : "", xs[i]);
    printf("\n");
    return 0;
}
`,
      idiom: 'Every compare function has this shape: if the first key differs, answer. Otherwise try the next.',
    },
    different: {
      starter: prog`
#include <stdio.h>
#include <stdlib.h>

int cmp(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int xs[100], n = 0;
    while (n < 100 && scanf("%d", &xs[n]) == 1) n++;

    // sort, then count (cmp is ready for you)
    printf("%d\n", n * (cmp(xs, xs) + 1));
    return 0;
}
`,
      idiom: 'Many questions get easy after sorting: equal ones, the smallest gap, the middle one.',
    },
    board: {
      starter: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct { char name[20]; int marks; } Student;

int cmp(const void *a, const void *b) {
    const Student *p = a, *q = b;
    // your code here
    return p == q;
}

int main(void) {
    Student s[50];
    int n = 0;
    while (n < 50 && scanf("%19s %d", s[n].name, &s[n].marks) == 2) n++;
    qsort(s, n, sizeof s[0], cmp);
    for (int i = 0; i < n; i++) printf("%s\n", s[i].name);
    return 0;
}
`,
      idiom: 'Give it a name that says the order, such as `by_marks_then_name`.',
    },
    price: {
      starter: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct { char name[20]; int price; } Item;

int by_name(const void *a, const void *b) {
    const Item *p = a, *q = b;
    return strcmp(p->name, q->name);
}

int main(void) {
    Item list[50], key = {.price = 0};
    int n;
    if (scanf("%d", &n) != 1 || n > 50) return 1;
    for (int i = 0; i < n; i++) {
        if (scanf("%19s %d", list[i].name, &list[i].price) != 2) return 1;
    }
    if (scanf("%19s", key.name) != 1) return 1;

    // sort list, look for key, print the price
    printf("%d\n", by_name(&key, &list[0]));
    return 0;
}
`,
      idiom: 'The key may be any type, if the compare function knows it. The first argument is always the key.',
    },
  },
}
export default pack
