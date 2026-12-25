import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-pass-copy': prog`
int grow(int n) {
    n += {=add};                 // @change
    return n;                    // @give
}
int x = {=x};                    // @start
grow(x);                         // @call1,ret1
x = grow(x);                     // @call2,ret2
printf("%d\n", x);               // @done`,
    'pl-pass-swap': prog`
void swap(int *p, int *q) {      // @call
    int old = *p;                // @keep
    *p = *q;                     // @first
    *q = old;                    // @second
}
swap(&a, &b);                    // @start
printf("%d %d\n", a, b);         // @done`,
    'pl-pass-share': prog`
void change(int *xs) {           // @call
    xs[0] = 9;                   // @put
    int other[] = {0};
    xs = other;                  // @point
}
change(nums);                    // @start
printf("%d\n", nums[0]);         // @done`,
    'pl-pass-lend': prog`
int total(const int *xs, int n) { // @call
    int sum = 0;
    for (int i = 0; i < n; i++)
        sum += xs[i];            // @add
    // xs[0] = 0;  refused       // @write
    return sum;                  // @give
}
printf("%d\n", total(nums, n));  // @start,done`,
    'pl-pass-string': prog`
void shout(char *s) {            // @call
    strcat(s, "!");              // @add
}
shout(word);                     // @start
puts(word);                      // @done`,
  },
  syntax: {
    values: [
      ['x', 'the caller\'s box: gets the new value'],
      ' = ',
      ['grow', 'works on its own copy'],
      '(',
      ['x', 'read here, and copied in'],
      ');',
    ],
    references: [
      'void swap(',
      ['int *p', 'p holds the address of an int'],
      ', int *q);\n\nint old = ',
      ['*p', 'the number p leads to'],
      ';\nswap(',
      ['&a', 'the address of a, not its value'],
      ', &b);',
    ],
    sharing: [
      'void change(',
      ['int *xs', 'leads to the caller\'s first number'],
      ') {\n    ',
      ['xs[0] = 9;', 'writes into the caller\'s array'],
      '\n    ',
      ['xs = other;', 'moves only this pointer'],
      '\n}',
    ],
    readonly: [
      'int total(',
      ['const', 'the numbers may not be written'],
      ' int ',
      ['*xs', 'the way to them, not a copy'],
      ', ',
      ['int n', 'how many: a pointer does not know'],
      ')',
    ],
    strings: [
      'char word[',
      ['8', 'room for 7 letters and the end mark'],
      '] = "hi";\n',
      ['strcat', 'writes behind the last letter'],
      '(',
      ['word', 'changed in place'],
      ', "!");',
    ],
  },
  bridge: {
    values: {
      code: prog`
int grow(int n) {
    n += 10;
    return n;
}

x = grow(x);`,
      rows: {
        call: { code: 'grow(x)', look: 'grow(x)', note: 'x is copied.' },
        change: { code: 'n += 10', look: 'n += 10' },
        back: { code: 'x = grow(x)', look: 'x = grow(x)' },
      },
    },
    references: {
      code: prog`
void swap(int *p, int *q) {
    int old = *p;
    *p = *q;
    *q = old;
}

swap(&a, &b);`,
      rows: {
        takes: { code: 'int *p', look: 'int *p' },
        call: { code: 'swap(&a, &b)', look: 'swap(&a, &b)' },
        touch: { code: '*p = …', look: '*p' },
      },
    },
    sharing: {
      code: prog`
void change(int *xs) {
    xs[0] = 9;
}

change(nums);`,
      rows: {
        what: { code: 'change(nums)', look: 'change(nums)', means: 'shares', note: 'The address of the first number goes in.' },
        item: { code: 'xs[0] = 9', look: 'xs[0] = 9', means: 'seen', note: 'The caller sees it.' },
        copy: { code: 'memcpy(own, nums, sizeof nums)', look: 'memcpy' },
      },
    },
    readonly: {
      code: prog`
int total(const int *xs, int n) {
    int sum = 0;
    for (int i = 0; i < n; i++) {
        sum += xs[i];
    }
    return sum;
}`,
      rows: {
        promise: { code: 'const int *xs', look: 'const pointer' },
        fixed: { code: 'const int nums[] = {1, 2};', look: 'const array' },
      },
    },
    strings: {
      code: prog`
void shout(char *s) {
    strcat(s, "!");
}

shout(word);`,
      rows: {
        inplace: { code: "s[0] = 'H';", look: "s[0] = 'H'", note: 'The caller sees it.' },
        join: { code: 'strcat(s, "!");', look: 'strcat', note: 'There must be room for it.' },
      },
    },
  },
  labs: {
    values: {
      code: prog`
#include <stdio.h>

int grow(int n) {
    n += 10;
    return n;
}

int main(void) {
    int x = 5;
    grow(x);
    printf("%d\n", x);
    x = grow(x);
    printf("%d\n", x);
    return 0;
}
`,
      out: '5\n15\n',
    },
    references: {
      code: prog`
#include <stdio.h>

void add_to(int *total, int n) {
    *total += n;
}

int main(void) {
    int total = 5;
    add_to(&total, 3);
    add_to(&total, 4);
    printf("%d\n", total);
    return 0;
}
`,
      out: '12\n',
    },
    sharing: {
      code: prog`
#include <stdio.h>

void change(int *xs) {
    int other[] = {0};
    xs[0] = 9;
    xs = other;
    printf("inside: %d\n", xs[0]);
}

int main(void) {
    int nums[] = {1, 2, 3};
    change(nums);
    printf("%d %d %d\n", nums[0], nums[1], nums[2]);
    return 0;
}
`,
      out: 'inside: 0\n9 2 3\n',
    },
    readonly: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int by_size(const void *a, const void *b) {
    return *(const int *)a - *(const int *)b;
}

int smallest(const int *xs) {
    int own[3];
    memcpy(own, xs, sizeof own);      // a copy to sort
    qsort(own, 3, sizeof own[0], by_size);
    return own[0];
}

int main(void) {
    int nums[] = {3, 1, 2};
    printf("smallest %d\n", smallest(nums));
    printf("%d %d %d\n", nums[0], nums[1], nums[2]);
    return 0;
}
`,
      out: 'smallest 1\n3 1 2\n',
    },
    strings: {
      code: prog`
#include <stdio.h>
#include <string.h>

void shout(char *s) {
    strcat(s, "!");
    puts(s);
}

int main(void) {
    char word[8] = "hi";
    shout(word);
    puts(word);
    return 0;
}
`,
      out: 'hi!\nhi!\n',
      ask: { answer: 1, why: 's leads to the letters of word. There is only one text, and strcat changed it.' },
    },
  },
  breaks: {
    values: {
      code: prog`
#include <stdio.h>

void half_off(int price) {
    price = price / 2;
    printf("sale: %d\n", price);
}

int main(void) {
    int price = 80;
    half_off(price);
    printf("to pay: %d\n", price);
    return 0;
}
`,
      kind: 'wrong',
      line: [4, 10],
      shows: 'sale: 40\nto pay: 80\n',
      why: 'half_off changed its own price. The two only share a name.',
      fix: prog`
#include <stdio.h>

int half_off(int price) {
    return price / 2;
}

int main(void) {
    int price = 80;
    price = half_off(price);
    printf("to pay: %d\n", price);
    return 0;
}
`,
      out: 'to pay: 40\n',
    },
    references: {
      code: prog`
#include <stdio.h>

void swap(int a, int b) {
    int old = a;
    a = b;
    b = old;
    printf("inside: %d %d\n", a, b);
}

int main(void) {
    int a = 1, b = 2;
    swap(a, b);
    printf("outside: %d %d\n", a, b);
    return 0;
}
`,
      kind: 'wrong',
      line: [3, 12],
      shows: 'inside: 2 1\noutside: 1 2\n',
      why: 'swap got two copies and swapped those.',
      fix: prog`
#include <stdio.h>

void swap(int *a, int *b) {
    int old = *a;
    *a = *b;
    *b = old;
}

int main(void) {
    int a = 1, b = 2;
    swap(&a, &b);
    printf("outside: %d %d\n", a, b);
    return 0;
}
`,
      out: 'outside: 2 1\n',
    },
    double: {
      code: prog`
#include <stdio.h>

int double_sum(int *xs, int n) {
    int sum = 0;
    for (int i = 0; i < n; i++) {
        xs[i] *= 2;
        sum += xs[i];
    }
    return sum;
}

int main(void) {
    int prices[] = {10, 20};
    printf("double: %d\n", double_sum(prices, 2));
    printf("first price: %d\n", prices[0]);
    return 0;
}
`,
      kind: 'wrong',
      line: 6,
      shows: 'double: 60\nfirst price: 20\n',
      why: 'Working out the sum also doubled the caller\'s prices.',
      fix: prog`
#include <stdio.h>

int double_sum(const int *xs, int n) {
    int sum = 0;
    for (int i = 0; i < n; i++) {
        sum += xs[i] * 2;
    }
    return sum;
}

int main(void) {
    int prices[] = {10, 20};
    printf("double: %d\n", double_sum(prices, 2));
    printf("first price: %d\n", prices[0]);
    return 0;
}
`,
      out: 'double: 60\nfirst price: 10\n',
    },
    readonly: {
      code: prog`
#include <stdio.h>

int first(const int *xs) {
    xs[0] = 0;
    return xs[0];
}

int main(void) {
    int nums[] = {3, 1, 2};
    printf("%d\n", first(nums));
    return 0;
}
`,
      kind: 'compile',
      line: 4,
      shows: "error: assignment of read-only location '*xs'",
      match: 'assignment of read-only location',
      why: 'const promises the caller that nothing is written. The compiler holds you to it.',
      fix: prog`
#include <stdio.h>

int first(const int *xs) {
    return xs[0];
}

int main(void) {
    int nums[] = {3, 1, 2};
    printf("%d\n", first(nums));
    return 0;
}
`,
      out: '3\n',
    },
    bye: {
      code: prog`
#include <stdio.h>

void rename_to_bye(const char *s) {
    s = "bye";
    puts(s);
}

int main(void) {
    char word[8] = "hi";
    rename_to_bye(word);
    puts(word);
    return 0;
}
`,
      kind: 'wrong',
      line: [3, 4],
      shows: 'bye\nhi\n',
      why: 's = "bye" points s at another text. The letters of word were never touched.',
      fix: prog`
#include <stdio.h>
#include <string.h>

void rename_to_bye(char *s) {
    strcpy(s, "bye");
    puts(s);
}

int main(void) {
    char word[8] = "hi";
    rename_to_bye(word);
    puts(word);
    return 0;
}
`,
      out: 'bye\nbye\n',
    },
  },
  arrange: {
    twice: {
      before: prog`
#include <stdio.h>
#include <string.h>
`,
      lines: [
        'void shout(char *s) {',
        '    strcat({{s|"!"|word}}, "!");',
        '}',
        'int main(void) {',
        '    char word[8] = "hi";',
        '    shout(word);',
        '    shout(word);',
        '    puts(word);',
      ],
      // A word declared above main also works.
      free: [[3, 4]],
      after: prog`
    return 0;
}
`,
      out: 'hi!!\n',
    },
    swap: {
      before: prog`
#include <stdio.h>
`,
      lines: [
        'void swap(int *p, int *q) {',
        '    int old = *p;',
        '    *p = {{*q|q|&q}};',
        '    *q = old;',
        '}',
      ],
      after: prog`
int main(void) {
    int a = 1, b = 2;
    swap(&a, &b);
    printf("%d %d\n", a, b);
    return 0;
}
`,
      out: '2 1\n',
    },
  },
  makes: {
    thrice: {
      starter: prog`
#include <stdio.h>

int grow(int n) {
    return n + 10;
}

int main(void) {
    int x;
    if (scanf("%d", &x) != 1) return 1;
    grow(x);
    grow(x);
    grow(x);
    printf("%d\n", x);
    return 0;
}
`,
      idiom: 'gcc can warn when a result is thrown away: mark `grow` with `[[nodiscard]]` (C23).',
    },
    swap: {
      starter: prog`
#include <stdio.h>

void swap(int *p, int *q) {
    *p = *q;
    *q = *p;
}

int main(void) {
    int a, b;
    if (scanf("%d %d", &a, &b) != 2) return 1;
    swap(&a, &b);
    printf("%d %d\n", a, b);
    return 0;
}
`,
      idiom: 'Three lines and a helper: C programmers write exactly this.',
    },
    raise: {
      starter: prog`
#include <stdio.h>

void raise_all(int *xs, int n, int k) {
    // add k to every one of the n numbers
    if (n > 0) xs[0] += k;
}

int main(void) {
    int k, xs[100], n = 0;
    if (scanf("%d", &k) != 1) return 1;
    while (n < 100 && scanf("%d", &xs[n]) == 1) n++;
    raise_all(xs, n, k);
    for (int i = 0; i < n; i++) printf(i ? " %d" : "%d", xs[i]);
    printf("\n");
    return 0;
}
`,
      idiom: 'The pointer and the length always travel together in C.',
    },
    middle: {
      starter: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int by_size(const void *a, const void *b) {
    return *(const int *)a - *(const int *)b;
}

int middle(int *xs, int n) {
    qsort(xs, n, sizeof xs[0], by_size);
    return xs[n / 2];
}

int main(void) {
    int xs[99], n = 0;
    while (n < 99 && scanf("%d", &xs[n]) == 1) n++;
    printf("%d\n", middle(xs, n));
    for (int i = 0; i < n; i++) printf(i ? " %d" : "%d", xs[i]);
    printf("\n");
    return 0;
}
`,
      idiom: '`const int *xs` in the first line tells every caller that the list is safe.',
    },
    cheer: {
      starter: prog`
#include <stdio.h>
#include <string.h>

void shout(char *s) {
    // add one "!" to the caller's text
    printf("%s!\n", s);
}

int main(void) {
    char word[40];
    int n;
    if (scanf("%19s %d", word, &n) != 2) return 1;
    for (int i = 0; i < n; i++) shout(word);
    puts(word);
    return 0;
}
`,
      idiom: 'Pass the size along in real programs, so `shout` can stop when the row is full.',
    },
  },
  questions: {
    'pa-val-out': { code: prog`
int twice(int n) {
    n = n * 2;
    return n;
}

int main(void) {
    int x = 7;
    twice(x);
    printf("%d\n", x);
}` },
    'pa-ref-swap': { answer: 0, explain: '`swap(&a, &b)` hands over two addresses, and the function writes there.' },
    'pa-sh-after': { code: prog`
void change(int *xs) {
    xs[0] = 9;
}

int main(void) {
    int nums[] = {1, 2, 3};
    change(nums);
    printf("%d\n", nums[0]);
}` },
    'pa-sh-rebind': { code: prog`
void change(int *xs) {
    int other[] = {1, 2, 3};
    xs = other;
    xs[0] = 9;
}

int main(void) {
    int nums[] = {1, 2, 3};
    change(nums);
    printf("%d\n", nums[0]);
}` },
    'pa-str-out': { code: prog`
void loud(const char *s) {
    char own[8];
    strcpy(own, s);
    strcat(own, "!");
}

int main(void) {
    char word[8] = "ok";
    loud(word);
    puts(word);
}` },
    'pa-str-c': { answer: 1, explain: 'A text is an array of letters. Whoever has its address can write there, if there is room.' },
    'pa-str-return': { prompt: 'shout builds its text in new memory and hands it back. Put the steps of `word = shout(word)` in order.' },
  },
}
export default pack
