import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  digits: prog`
#include <stdio.h>

int digit_sum(int n) {
    int total = 0;
    while (n > 0) {
        total += n % 10;
        n /= 10;
    }
    return total;
}

int main(void) {
    int count, n;
    if (scanf("%d", &count) != 1) return 1;
    while (count-- > 0 && scanf("%d", &n) == 1) printf("%d\n", digit_sum(n));
    return 0;
}
`,
  remember: prog`
#include <stdio.h>
#include <stdlib.h>

int *held[100];
int count = 0;

void remember(int number) {
    int *page = malloc(1000 * sizeof *page);
    if (page == NULL) exit(1);
    page[0] = number;
    held[count++] = page;
    if (count > 3) {
        free(held[0]);
        for (int i = 1; i < count; i++) held[i - 1] = held[i];
        count--;
    }
}

int main(void) {
    int n, number;
    if (scanf("%d", &n) != 1 || n > 100) return 1;
    while (n-- > 0 && scanf("%d", &number) == 1) remember(number);
    for (int i = 0; i < count; i++) {
        printf("%d ", held[i][0]);
        free(held[i]);
    }
    printf("\n");
    return 0;
}
`,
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
