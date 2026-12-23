#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *p, const void *q) {
    long long x = *(const long long *)p, y = *(const long long *)q;
    return (x > y) - (x < y);
}

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    long long *key = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) {
        long long x, y;
        scanf("%lld %lld", &x, &y);
        key[i] = (x * x + y * y) * 1000000LL + i;
    }
    qsort(key, n, sizeof(long long), cmp);
    for (int i = 0; i < k; i++) printf(i ? " %lld" : "%lld", key[i] % 1000000LL + 1);
    printf("\n");
    return 0;
}
