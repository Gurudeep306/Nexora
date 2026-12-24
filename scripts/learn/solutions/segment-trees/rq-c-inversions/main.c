#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *x, const void *y) { int a = *(const int *)x, b = *(const int *)y; return (a > b) - (a < b); }

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *a = malloc(n * sizeof *a), *vals = malloc(n * sizeof *vals);
    for (int i = 0; i < n; i++) { scanf("%d", &a[i]); vals[i] = a[i]; }
    qsort(vals, n, sizeof *vals, cmp);            /* coordinate compression */
    int m = 0;
    for (int i = 0; i < n; i++) if (i == 0 || vals[i] != vals[i - 1]) vals[m++] = vals[i];
    int *fw = calloc(m + 1, sizeof *fw);
    long long inv = 0;
    for (int j = 0; j < n; j++) {
        int lo = 0, hi = m - 1;
        while (lo < hi) { int mid = (lo + hi) / 2; if (vals[mid] < a[j]) lo = mid + 1; else hi = mid; }
        int r = lo + 1, le = 0;                   /* earlier values <= a[j] */
        for (int i = r; i > 0; i -= i & -i) le += fw[i];
        inv += j - le;                            /* earlier values > a[j] */
        for (int i = r; i <= m; i += i & -i) fw[i]++;
    }
    printf("%lld\n", inv);
    return 0;
}
