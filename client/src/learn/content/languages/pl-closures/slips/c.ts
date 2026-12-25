import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/c'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  times: {
    once: prog`
#include <stdio.h>

int add_three(int n) { return n + 3; }

int apply_times(int (*f)(int), int n, int x) {
    if (n > 0) x = f(x);
    return x;
}

int main(void) {
    int n, x;
    if (scanf("%d %d", &n, &x) != 2) return 1;
    printf("%d\n", apply_times(add_three, n, x));
    return 0;
}
`,
    'one-more': prog`
#include <stdio.h>

int add_three(int n) { return n + 3; }

int apply_times(int (*f)(int), int n, int x) {
    for (int i = 0; i <= n; i++) x = f(x);
    return x;
}

int main(void) {
    int n, x;
    if (scanf("%d %d", &n, &x) != 2) return 1;
    printf("%d\n", apply_times(add_three, n, x));
    return 0;
}
`,
    lost: swap(solutions.times, ['i < n; i++) x = f(x);', 'i < n; i++) f(x);']),
  },
  big: {
    zero: prog`
#include <stdio.h>

int is_big(int k) { return k > 0; }

int count_if(const int *xs, int n, int (*test)(int)) {
    int count = 0;
    for (int i = 0; i < n; i++) {
        if (test(xs[i])) count++;
    }
    return count;
}

int main(void) {
    int xs[100], n = 0;
    while (n < 100 && scanf("%d", &xs[n]) == 1) n++;
    printf("%d\n", count_if(xs, n, is_big));
    return 0;
}
`,
    'ten-too': prog`
#include <stdio.h>

int is_big(int k) { return k >= 10; }

int count_if(const int *xs, int n, int (*test)(int)) {
    int count = 0;
    for (int i = 0; i < n; i++) {
        if (test(xs[i])) count++;
    }
    return count;
}

int main(void) {
    int xs[100], n = 0;
    while (n < 100 && scanf("%d", &xs[n]) == 1) n++;
    printf("%d\n", count_if(xs, n, is_big));
    return 0;
}
`,
    small: swap(solutions.big, ['k > 10', 'k < 10']),
    sum: swap(solutions.big, ['count++', 'count += xs[i]']),
  },
  running: {
    echo: prog`
#include <stdio.h>

struct total { int sum; };

int add(struct total t, int x) {
    t.sum += x;
    return t.sum;
}

int main(void) {
    struct total t = {0};
    int x;
    while (scanf("%d", &x) == 1) {
        printf("%d\n", add(t, x));
    }
    return 0;
}
`,
    behind: prog`
#include <stdio.h>

struct total { int sum; };

int add(struct total *t, int x) {
    int was = t->sum;
    t->sum += x;
    return was;
}

int main(void) {
    struct total t = {0};
    int x;
    while (scanf("%d", &x) == 1) {
        printf("%d\n", add(&t, x));
    }
    return 0;
}
`,
  },
  table: {
    after: prog`
#include <stdio.h>

struct times { const int *k; };

int apply(struct times t, int x) { return x * *t.k; }

int main(void) {
    int x, k;
    if (scanf("%d", &x) != 1) return 1;
    struct times all[3];
    for (k = 1; k <= 3; k++) all[k - 1].k = &k;
    for (int i = 0; i < 3; i++) printf("%d\n", apply(all[i], x));
    return 0;
}
`,
    'from-zero': prog`
#include <stdio.h>

struct times { int k; };

int apply(struct times t, int x) { return x * t.k; }

int main(void) {
    int x, k;
    if (scanf("%d", &x) != 1) return 1;
    struct times all[3];
    for (k = 0; k < 3; k++) all[k].k = k;
    for (int i = 0; i < 3; i++) printf("%d\n", apply(all[i], x));
    return 0;
}
`,
    'two-only': swap(solutions.table, ['i < 3', 'i < 2']),
    plus: swap(solutions.table, ['x * t.k', 'x + t.k']),
  },
  evens: {
    all: prog`
#include <stdio.h>

int main(void) {
    int x, total = 0;
    while (scanf("%d", &x) == 1) {
        total += x * x;
    }
    printf("%d\n", total);
    return 0;
}
`,
    plain: prog`
#include <stdio.h>

int main(void) {
    int x, total = 0;
    while (scanf("%d", &x) == 1) {
        if (x % 2 == 0) total += x;
    }
    printf("%d\n", total);
    return 0;
}
`,
    odd: swap(solutions.evens, ['x % 2 == 0', 'x % 2 != 0']),
    'how-many': swap(solutions.evens, ['total += x * x', 'total++']),
  },
}
export default slips
