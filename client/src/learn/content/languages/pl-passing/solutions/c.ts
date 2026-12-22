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
  middle: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int by_size(const void *a, const void *b) {
    return *(const int *)a - *(const int *)b;
}

int middle(const int *xs, int n) {
    int own[99];
    memcpy(own, xs, n * sizeof own[0]);
    qsort(own, n, sizeof own[0], by_size);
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
  cheer: prog`
#include <stdio.h>
#include <string.h>

void shout(char *s) {
    strcat(s, "!");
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
}
export default solutions
