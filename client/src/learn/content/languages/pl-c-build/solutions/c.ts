import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  max2: prog`
#include <stdio.h>

#define MAX2(a, b) ((a) > (b) ? (a) : (b))

int main(void) {
    int a, b;
    if (scanf("%d %d", &a, &b) != 2) return 1;
    printf("%d\n", 10 * MAX2(a, b + 1));
    return 0;
}
`,
  average: prog`
#include <stdio.h>

double average(const int *a, int n);

int main(void) {
    int a[50], n = 0;
    while (n < 50 && scanf("%d", &a[n]) == 1) n++;
    if (n == 0) return 1;
    printf("%.1f\n", average(a, n));
    return 0;
}

double average(const int *a, int n) {
    double sum = 0;
    for (int i = 0; i < n; i++) sum += a[i];
    return sum / n;
}
`,
  ticket: prog`
#include <stdio.h>

static int last = 0;

int ticket(void) {
    last++;
    return last;
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    for (int i = 0; i < n; i++) printf("%d%s", ticket(), i < n - 1 ? " " : "\n");
    return 0;
}
`,
  stale: prog`
#include <stdbool.h>
#include <stdio.h>

bool stale(int target, const int *source, int n) {
    for (int i = 0; i < n; i++) {
        if (source[i] > target) return true;
    }
    return false;
}

int main(void) {
    int target, source[50], n = 0;
    if (scanf("%d", &target) != 1) return 1;
    while (n < 50 && scanf("%d", &source[n]) == 1) n++;
    printf("%s\n", stale(target, source, n) ? "build" : "up to date");
    return 0;
}
`,
}
export default solutions
