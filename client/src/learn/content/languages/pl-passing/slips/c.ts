import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/c'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  thrice: {
    dropped: prog`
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
    once: prog`
#include <stdio.h>

int grow(int n) {
    return n + 10;
}

int main(void) {
    int x;
    if (scanf("%d", &x) != 1) return 1;
    x = grow(x);
    grow(x);
    grow(x);
    printf("%d\n", x);
    return 0;
}
`,
    twice: swap(solutions.thrice, ['    x = grow(x);\n    x = grow(x);\n    x = grow(x);', '    x = grow(x);\n    x = grow(x);']),
  },
  swap: {
    'second-twice': prog`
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
    'first-twice': prog`
#include <stdio.h>

void swap(int *p, int *q) {
    *q = *p;
    *p = *q;
}

int main(void) {
    int a, b;
    if (scanf("%d %d", &a, &b) != 2) return 1;
    swap(&a, &b);
    printf("%d %d\n", a, b);
    return 0;
}
`,
    unchanged: swap(solutions.swap, ['int *p, int *q', 'int p, int q'], ['int old = *p', 'int old = p'], ['*p = *q', 'p = q'], ['*q = old', 'q = old'], ['swap(&a, &b)', 'swap(a, b)']),
  },
  raise: {
    first: prog`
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
    sets: prog`
#include <stdio.h>

void raise_all(int *xs, int n, int k) {
    for (int i = 0; i < n; i++) xs[i] = k;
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
    'not-last': swap(solutions.raise, ['i < n; i++) xs[i] += k', 'i < n - 1; i++) xs[i] += k']),
  },
  middle: {
    sorted: prog`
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
    unsorted: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int by_size(const void *a, const void *b) {
    return *(const int *)a - *(const int *)b;
}

int middle(const int *xs, int n) {
    int own[99];
    memcpy(own, xs, n * sizeof own[0]);
    return own[n / 2];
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
  },
  cheer: {
    prints: prog`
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
    one: prog`
#include <stdio.h>
#include <string.h>

void shout(char *s) {
    strcat(s, "!");
}

int main(void) {
    char word[40];
    int n;
    if (scanf("%19s %d", word, &n) != 2) return 1;
    shout(word);
    puts(word);
    return 0;
}
`,
    'one-more': swap(solutions.cheer, ['i < n', 'i <= n']),
  },
}
export default slips
