#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static int cmp(const void *p, const void *q) {
    long long x = *(const long long *)p, y = *(const long long *)q;
    return (x > y) - (x < y);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(sizeof(long long) * n), *keys = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    memcpy(keys, a, sizeof(long long) * n);
    qsort(keys, n, sizeof(long long), cmp);
    int m = 0;
    for (int i = 0; i < n; i++) if (m == 0 || keys[i] != keys[m - 1]) keys[m++] = keys[i];
    for (int i = 0; i < n; i++) {
        int lo = 0, hi = m - 1;
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (keys[mid] < a[i]) lo = mid + 1; else hi = mid;
        }
        printf(i ? " %d" : "%d", lo);
    }
    printf("\n");
    return 0;
}
