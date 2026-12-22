import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  countdown: prog`
#include <stdio.h>
#include <stdlib.h>

int *countdown(int n) {
    int *xs = calloc(n, sizeof *xs);
    for (int i = 0; i < n; i++) xs[i] = n - i;
    return xs;
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    int *xs = countdown(n);
    for (int i = 0; i < n; i++) printf("%d ", xs[i]);
    printf("\n");
    free(xs);
    return 0;
}
`,
  raised: prog`
#include <stdio.h>
#include <stdlib.h>

int *raised(const int *marks, int n) {
    int *fresh = calloc(n, sizeof *fresh);
    for (int i = 0; i < n; i++) fresh[i] = marks[i] + 10;
    return fresh;
}

void show(const int *xs, int n) {
    for (int i = 0; i < n; i++) printf("%d ", xs[i]);
    printf("\n");
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    int *marks = malloc(n * sizeof *marks);
    for (int i = 0; i < n; i++) if (scanf("%d", &marks[i]) != 1) return 1;
    int *fresh = raised(marks, n);
    show(marks, n);
    show(fresh, n);
    free(marks);
    free(fresh);
    return 0;
}
`,
  total: prog`
#include <stdio.h>

long long total(int n) {
    long long sum = 0;
    for (int i = 1; i <= n; i++) sum += i;
    return sum;
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    printf("%lld\n", total(n));
    return 0;
}
`,
}
export default solutions
