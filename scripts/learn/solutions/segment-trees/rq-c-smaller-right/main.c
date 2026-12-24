#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *x, const void *y) { int a = *(const int *)x, b = *(const int *)y; return (a > b) - (a < b); }

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *a = malloc(n * sizeof *a), *vals = malloc(n * sizeof *vals), *ans = malloc(n * sizeof *ans);
    for (int i = 0; i < n; i++) { scanf("%d", &a[i]); vals[i] = a[i]; }
    qsort(vals, n, sizeof *vals, cmp);
    int m = 0;
    for (int i = 0; i < n; i++) if (i == 0 || vals[i] != vals[i - 1]) vals[m++] = vals[i];
    int *fw = calloc(m + 1, sizeof *fw);
    for (int i = n - 1; i >= 0; i--) {
        int lo = 0, hi = m - 1;
        while (lo < hi) { int mid = (lo + hi) / 2; if (vals[mid] < a[i]) lo = mid + 1; else hi = mid; }
        int r = lo + 1, s = 0;
        for (int k = r - 1; k > 0; k -= k & -k) s += fw[k];   /* values to the right, strictly smaller */
        ans[i] = s;
        for (int k = r; k <= m; k += k & -k) fw[k]++;
    }
    for (int i = 0; i < n; i++) printf("%d%c", ans[i], i + 1 < n ? ' ' : '\n');
    return 0;
}
