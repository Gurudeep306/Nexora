#include <stdio.h>
#include <stdlib.h>

typedef struct { long long v; int i; } P;
typedef struct { int first; long long v; int count; } Run;
static int byValue(const void *x, const void *y) {
    const P *a = x, *b = y;
    if (a->v != b->v) return a->v < b->v ? -1 : 1;
    return a->i - b->i;
}
static int byFirst(const void *x, const void *y) { return ((const Run *)x)->first - ((const Run *)y)->first; }

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    P *p = malloc(sizeof(P) * n);
    Run *r = malloc(sizeof(Run) * n);
    for (int i = 0; i < n; i++) { scanf("%lld", &p[i].v); p[i].i = i; }
    qsort(p, n, sizeof(P), byValue);              /* equal values sit together, earliest first */
    int m = 0;
    for (int k = 0; k < n; ) {
        int j = k;
        while (j < n && p[j].v == p[k].v) j++;
        r[m].first = p[k].i; r[m].v = p[k].v; r[m].count = j - k; m++;
        k = j;
    }
    qsort(r, m, sizeof(Run), byFirst);            /* back to order of first appearance */
    for (int k = 0; k < m; k++) printf("%lld %d\n", r[k].v, r[k].count);
    free(p); free(r);
    return 0;
}
