import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  next: prog`
#include <limits.h>
#include <stdio.h>

int next(int x) {
    if (x == INT_MAX) return x;
    return x + 1;
}

int main(void) {
    int x;
    if (scanf("%d", &x) != 1) return 1;
    printf("%d\n", next(x));
    return 0;
}
`,
  add: prog`
#include <limits.h>
#include <stdbool.h>
#include <stdio.h>

bool add(int a, int b, int *sum) {
    if (b > 0 && a > INT_MAX - b) return false;
    if (b < 0 && a < INT_MIN - b) return false;
    *sum = a + b;
    return true;
}

int main(void) {
    int a, b, sum = 0;
    if (scanf("%d %d", &a, &b) != 2) return 1;
    if (add(a, b, &sum)) printf("%d\n", sum);
    else printf("does not fit\n");
    return 0;
}
`,
  shift: prog`
#include <stdio.h>

void move_up(int *a, int n) {
    for (int i = 0; i + 1 < n; i++) {
        a[i] = a[i + 1];
    }
}

int main(void) {
    int a[51] = {0}, n = 0;
    while (n < 50 && scanf("%d", &a[n]) == 1) n++;
    move_up(a, n);
    for (int i = 0; i + 1 < n; i++) printf("%d%s", a[i], i + 2 < n ? " " : "\n");
    return 0;
}
`,
  get: prog`
#include <stdio.h>

int get(const int *a, int n, int i) {
    if (i < 0 || i >= n) return -1;
    return a[i];
}

int main(void) {
    int room[52] = {99}, *a = room + 1, i, n = 0;
    if (scanf("%d", &i) != 1) return 1;
    while (n < 50 && scanf("%d", &a[n]) == 1) n++;
    printf("%d\n", get(a, n, i));
    return 0;
}
`,
}
export default solutions
