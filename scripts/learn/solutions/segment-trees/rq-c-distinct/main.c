#include <stdio.h>
#include <stdlib.h>

static int n, q;
static int *fw, *R;

static void add(int i, int d) { for (; i <= n; i += i & -i) fw[i] += d; }
static int prefix(int i) { int s = 0; for (; i > 0; i -= i & -i) s += fw[i]; return s; }
static int byR(const void *x, const void *y) { return R[*(const int *)x] - R[*(const int *)y]; }
static int cmpVal(const void *x, const void *y) {
    long long a = *(const long long *)x, b = *(const long long *)y;   /* value * 2^20 + position */
    return (a > b) - (a < b);
}

int main(void) {
    if (scanf("%d %d", &n, &q) != 2) return 0;
    int *a = malloc((n + 1) * sizeof *a), *L = malloc(q * sizeof *L), *order = malloc(q * sizeof *order);
    int *ans = malloc(q * sizeof *ans), *prev = malloc((n + 1) * sizeof *prev);
    R = malloc(q * sizeof *R);
    fw = calloc(n + 1, sizeof *fw);
    for (int i = 1; i <= n; i++) scanf("%d", &a[i]);
    for (int k = 0; k < q; k++) { scanf("%d %d", &L[k], &R[k]); order[k] = k; }
    /* prev[i] = the previous position holding a[i], found by sorting (value, position) pairs */
    long long *key = malloc(n * sizeof *key);
    for (int i = 1; i <= n; i++) key[i - 1] = (long long)a[i] * (1 << 20) + i;
    qsort(key, n, sizeof *key, cmpVal);
    for (int j = 0; j < n; j++) {
        int i = (int)(key[j] & ((1 << 20) - 1));
        prev[i] = (j > 0 && key[j - 1] >> 20 == key[j] >> 20) ? (int)(key[j - 1] & ((1 << 20) - 1)) : 0;
    }
    qsort(order, q, sizeof *order, byR);
    int k = 0;
    for (int i = 1; i <= n; i++) {
        if (prev[i]) add(prev[i], -1);            /* move the mark to i */
        add(i, 1);
        for (; k < q && R[order[k]] == i; k++) ans[order[k]] = prefix(i) - prefix(L[order[k]] - 1);
    }
    for (int j = 0; j < q; j++) printf("%d\n", ans[j]);
    return 0;
}
