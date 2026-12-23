#include <stdio.h>
#include <stdlib.h>

/* C has no built-in set: sort, then measure runs, skipping repeated values */
int cmp(const void *a, const void *b) {
    long long x = *(const long long *)a, y = *(const long long *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    qsort(a, n, sizeof(long long), cmp);
    int best = 1, len = 1;
    for (int i = 1; i < n; i++) {
        if (a[i] == a[i - 1]) continue;
        len = (a[i] == a[i - 1] + 1) ? len + 1 : 1;
        if (len > best) best = len;
    }
    printf("%d\n", best);
    return 0;
}
