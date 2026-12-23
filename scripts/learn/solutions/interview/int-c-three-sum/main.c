#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *x, const void *y) {
    long long a = *(const long long *)x, b = *(const long long *)y;
    return (a > b) - (a < b);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(sizeof(long long) * n), res = 0;
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    qsort(a, n, sizeof(long long), cmp);
    for (int i = 0; i < n; i++) {
        if (i && a[i] == a[i - 1]) continue;          /* same smallest value: same triples */
        int lo = i + 1, hi = n - 1;
        while (lo < hi) {
            long long t = a[i] + a[lo] + a[hi];
            if (t < 0) lo++;
            else if (t > 0) hi--;
            else {
                res++;
                long long x = a[lo], y = a[hi];
                while (lo < hi && a[lo] == x) lo++;   /* skip copies of this pair */
                while (lo < hi && a[hi] == y) hi--;
            }
        }
    }
    printf("%lld\n", res);
    free(a);
    return 0;
}
