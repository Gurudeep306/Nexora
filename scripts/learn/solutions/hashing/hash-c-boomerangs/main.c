#include <stdio.h>
#include <stdlib.h>

int cmp(const void *a, const void *b) {
    long long x = *(const long long *)a, y = *(const long long *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *x = malloc(sizeof(long long) * n), *y = malloc(sizeof(long long) * n), *d = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld %lld", &x[i], &y[i]);
    long long total = 0;
    for (int i = 0; i < n; i++) {
        int m = 0;
        for (int j = 0; j < n; j++) if (j != i) { long long dx = x[j] - x[i], dy = y[j] - y[i]; d[m++] = dx * dx + dy * dy; }
        qsort(d, m, sizeof(long long), cmp);
        for (int a = 0; a < m;) { int b = a; while (b < m && d[b] == d[a]) b++; long long c = b - a; total += c * (c - 1); a = b; }
    }
    printf("%lld\n", total);
    return 0;
}
