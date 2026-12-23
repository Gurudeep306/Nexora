#include <stdio.h>
#include <stdlib.h>

int cmp(const void *x, const void *y) {
    long long a = *(const long long *)x, b = *(const long long *)y;
    return (a > b) - (a < b);
}

int main(void) {
    int n;
    scanf("%d", &n);
    long long *a = malloc(sizeof(long long) * n), *res = malloc(sizeof(long long) * n);
    int *pos = malloc(sizeof(int) * 2 * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    qsort(a, n, sizeof(long long), cmp);
    int head = 0, tail = 0;
    for (int i = 0; i < n; i++) pos[tail++] = i;
    for (int i = 0; i < n; i++) {
        res[pos[head++]] = a[i];                    /* this position is revealed next */
        if (head < tail) pos[tail++] = pos[head++]; /* next goes to the bottom */
    }
    for (int i = 0; i < n; i++) printf(i + 1 == n ? "%lld\n" : "%lld ", res[i]);
    free(a); free(res); free(pos);
    return 0;
}
