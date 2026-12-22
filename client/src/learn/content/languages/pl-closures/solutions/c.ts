import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  times: prog`
#include <stdio.h>

int add_three(int n) { return n + 3; }

int apply_times(int (*f)(int), int n, int x) {
    for (int i = 0; i < n; i++) x = f(x);
    return x;
}

int main(void) {
    int n, x;
    if (scanf("%d %d", &n, &x) != 2) return 1;
    printf("%d\n", apply_times(add_three, n, x));
    return 0;
}
`,
  big: prog`
#include <stdio.h>

int is_big(int k) { return k > 10; }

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
  running: prog`
#include <stdio.h>

struct total { int sum; };

int add(struct total *t, int x) {
    t->sum += x;
    return t->sum;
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
  table: prog`
#include <stdio.h>

struct times { int k; };

int apply(struct times t, int x) { return x * t.k; }

int main(void) {
    int x, k;
    if (scanf("%d", &x) != 1) return 1;
    struct times all[3];
    for (k = 1; k <= 3; k++) all[k - 1].k = k;
    for (int i = 0; i < 3; i++) printf("%d\n", apply(all[i], x));
    return 0;
}
`,
  evens: prog`
#include <stdio.h>

int main(void) {
    int x, total = 0;
    while (scanf("%d", &x) == 1) {
        if (x % 2 == 0) total += x * x;
    }
    printf("%d\n", total);
    return 0;
}
`,
}
export default solutions
