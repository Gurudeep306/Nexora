#include <stdio.h>
#include <stdlib.h>

/* The distinct remainders are sorted once; last[] is indexed by a remainder's rank. */
static int cmp(const void *a, const void *b) {
    long long x = *(const long long *)a, y = *(const long long *)b;
    return (x > y) - (x < y);
}

static int rank_of(const long long *u, int m, long long v) {
    int lo = 0, hi = m - 1;
    while (lo <= hi) {
        int mid = (lo + hi) / 2;
        if (u[mid] == v) return mid;
        if (u[mid] < v) lo = mid + 1; else hi = mid - 1;
    }
    return -1;
}

int main(void) {
    int n;
    long long p;
    if (scanf("%d %lld", &n, &p) != 2) return 0;
    long long *a = malloc(sizeof(long long) * n), r = 0;
    for (int i = 0; i < n; i++) { scanf("%lld", &a[i]); r = (r + a[i]) % p; }
    if (r == 0) { puts("0"); return 0; }
    long long *R = malloc(sizeof(long long) * (n + 1)), *u = malloc(sizeof(long long) * (n + 1));
    R[0] = 0;
    for (int i = 0; i < n; i++) R[i + 1] = (R[i] + a[i]) % p;
    for (int i = 0; i <= n; i++) u[i] = R[i];
    qsort(u, n + 1, sizeof(long long), cmp);
    int m = 0;
    for (int i = 0; i <= n; i++) if (m == 0 || u[m - 1] != u[i]) u[m++] = u[i];
    int *last = malloc(sizeof(int) * m);
    for (int i = 0; i < m; i++) last[i] = -2;        /* -2: not seen yet */
    last[rank_of(u, m, 0)] = -1;
    int best = n;
    for (int j = 0; j < n; j++) {
        long long cur = R[j + 1];
        long long want = ((cur - r) % p + p) % p;
        int k = rank_of(u, m, want);
        if (k >= 0 && last[k] != -2 && j - last[k] < best) best = j - last[k];
        last[rank_of(u, m, cur)] = j;
    }
    printf("%d\n", best < n ? best : -1);
    return 0;
}
