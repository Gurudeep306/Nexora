#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* sort the rows, then find each column's matching rows with two binary searches */
static int n, g[300][300], ord[300], col[300];

static int cmprow(const int *a, const int *b) {
    for (int i = 0; i < n; i++) if (a[i] != b[i]) return a[i] < b[i] ? -1 : 1;
    return 0;
}
static int cmpidx(const void *x, const void *y) { return cmprow(g[*(const int *)x], g[*(const int *)y]); }

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int r = 0; r < n; r++) for (int c = 0; c < n; c++) scanf("%d", &g[r][c]);
    for (int r = 0; r < n; r++) ord[r] = r;
    qsort(ord, n, sizeof(int), cmpidx);
    long long ans = 0;
    for (int c = 0; c < n; c++) {
        for (int r = 0; r < n; r++) col[r] = g[r][c];
        int lo = 0, hi = n;                                   /* first row >= col */
        while (lo < hi) { int m = (lo + hi) / 2; if (cmprow(g[ord[m]], col) < 0) lo = m + 1; else hi = m; }
        int a = lo;
        hi = n;                                               /* first row > col */
        while (lo < hi) { int m = (lo + hi) / 2; if (cmprow(g[ord[m]], col) <= 0) lo = m + 1; else hi = m; }
        ans += lo - a;
    }
    printf("%lld\n", ans);
    return 0;
}
