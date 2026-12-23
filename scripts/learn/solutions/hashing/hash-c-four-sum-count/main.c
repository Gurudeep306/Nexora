#include <stdio.h>
#include <stdlib.h>

int cmp(const void *a, const void *b) {
    long long x = *(const long long *)a, y = *(const long long *)b;
    return (x > y) - (x < y);
}
static int lower(const long long *a, int n, long long x) {
    int lo = 0, hi = n;
    while (lo < hi) { int m = (lo + hi) / 2; if (a[m] < x) lo = m + 1; else hi = m; }
    return lo;
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *v[4];
    for (int r = 0; r < 4; r++) { v[r] = malloc(sizeof(long long) * n); for (int i = 0; i < n; i++) scanf("%lld", &v[r][i]); }
    int m = n * n, p = 0;
    long long *ab = malloc(sizeof(long long) * m);
    for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) ab[p++] = v[0][i] + v[1][j];
    qsort(ab, m, sizeof(long long), cmp);
    long long total = 0;
    for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) {
        long long want = -(v[2][i] + v[3][j]);
        total += lower(ab, m, want + 1) - lower(ab, m, want);
    }
    printf("%lld\n", total);
    return 0;
}
