#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *p, const void *q) {
    long long x = *(const long long *)p, y = *(const long long *)q;
    return (x > y) - (x < y);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *key = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) {
        long long x;
        scanf("%lld", &x);
        key[i] = ((x + 1000000000LL) << 18) | i;
    }
    qsort(key, n, sizeof(long long), cmp);
    int *home = malloc(sizeof(int) * n);
    char *seen = calloc(n, 1);
    for (int p = 0; p < n; p++) home[(int)(key[p] & ((1 << 18) - 1))] = p;
    int cycles = 0;
    for (int i = 0; i < n; i++) {
        if (seen[i]) continue;
        cycles++;
        for (int j = i; !seen[j]; j = home[j]) seen[j] = 1;
    }
    printf("%d\n", n - cycles);
    return 0;
}
