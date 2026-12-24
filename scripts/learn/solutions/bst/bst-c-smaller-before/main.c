#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 100005

long long a[MAXN], vals[MAXN];
int fen[MAXN];

int cmp(const void *x, const void *y) {
    long long p = *(const long long *)x, q = *(const long long *)y;
    return (p > q) - (p < q);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) { scanf("%lld", &a[i]); vals[i] = a[i]; }
    qsort(vals, n, sizeof(long long), cmp);
    int m = 0;
    for (int i = 0; i < n; i++) if (i == 0 || vals[i] != vals[i - 1]) vals[m++] = vals[i];
    /* Fenwick tree over ranks 1..m */
    for (int i = 0; i < n; i++) {
        int lo = 0, hi = m;
        while (lo < hi) { int mid = (lo + hi) / 2; if (vals[mid] < a[i]) lo = mid + 1; else hi = mid; }
        int r = lo + 1, c = 0;
        for (int j = r - 1; j > 0; j -= j & -j) c += fen[j]; /* marks strictly below rank r */
        for (int j = r; j <= m; j += j & -j) fen[j]++;
        printf(i ? " %d" : "%d", c);
    }
    printf("\n");
    return 0;
}
