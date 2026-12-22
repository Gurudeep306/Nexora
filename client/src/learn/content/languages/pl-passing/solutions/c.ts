import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  thrice: prog`
#include <stdio.h>

int grow(int n) {
    return n + 10;
}

int main(void) {
    int x;
    if (scanf("%d", &x) != 1) return 1;
    x = grow(x);
    x = grow(x);
    x = grow(x);
    printf("%d\n", x);
    return 0;
}
`,
  swap: prog`
#include <stdio.h>

void swap(int *p, int *q) {
    int old = *p;
    *p = *q;
    *q = old;
}

int main(void) {
    int a, b;
    if (scanf("%d %d", &a, &b) != 2) return 1;
    swap(&a, &b);
    printf("%d %d\n", a, b);
    return 0;
}
`,
  raise: prog`
#include <stdio.h>

void raise_all(int *xs, int n, int k) {
    for (int i = 0; i < n; i++) xs[i] += k;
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
}
export default solutions
