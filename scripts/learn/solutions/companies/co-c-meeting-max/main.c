#include <stdio.h>
#include <stdlib.h>

typedef struct { long long s, e; } M;
static int byEnd(const void *x, const void *y) {
    long long a = ((const M *)x)->e, b = ((const M *)y)->e;
    return (a > b) - (a < b);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    M *m = malloc(sizeof(M) * n);
    for (int i = 0; i < n; i++) scanf("%lld %lld", &m[i].s, &m[i].e);
    qsort(m, n, sizeof(M), byEnd);                   /* earliest end first */
    long long end = -1; int cnt = 0;
    for (int i = 0; i < n; i++)
        if (m[i].s >= end) { cnt++; end = m[i].e; }  /* fits after the last chosen meeting */
    printf("%d\n", cnt);
    free(m);
    return 0;
}
