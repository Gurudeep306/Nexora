#include <stdio.h>
#include <stdlib.h>

static int cmpll(const void *x, const void *y) {
    long long a = *(const long long *)x, b = *(const long long *)y;
    return (a > b) - (a < b);
}

int main(void) {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    const long long M = (1LL << 20) - 1;
    long long *pos = malloc(n * sizeof *pos);     /* value * 2^20 + position, sorted */
    for (int i = 1; i <= n; i++) { long long v; scanf("%lld", &v); pos[i - 1] = v << 20 | i; }
    qsort(pos, n, sizeof *pos, cmpll);
    int *L = malloc(q * sizeof *L), *R = malloc(q * sizeof *R), *ans = malloc(q * sizeof *ans);
    long long *X = malloc(q * sizeof *X), *order = malloc(q * sizeof *order);
    for (int k = 0; k < q; k++) { scanf("%d %d %lld", &L[k], &R[k], &X[k]); order[k] = X[k] << 20 | k; }
    qsort(order, q, sizeof *order, cmpll);
    int *fw = calloc(n + 1, sizeof *fw);
    int p = 0;
    for (int t = 0; t < q; t++) {
        int k = (int)(order[t] & M);
        while (p < n && (pos[p] >> 20) <= X[k]) {   /* switch on every value <= x */
            for (int i = (int)(pos[p] & M); i <= n; i += i & -i) fw[i]++;
            p++;
        }
        int s = 0;
        for (int i = R[k]; i > 0; i -= i & -i) s += fw[i];
        for (int i = L[k] - 1; i > 0; i -= i & -i) s -= fw[i];
        ans[k] = s;
    }
    for (int k = 0; k < q; k++) printf("%d\n", ans[k]);
    return 0;
}
