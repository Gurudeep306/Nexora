#include <stdio.h>
#include <stdlib.h>

/* No hash set in C: sort (value, index) pairs; the first pair of each run of
   equal values is that value's first appearance. Mark it, then print in order. */
typedef struct { long long v; int i; } P;
static int cmp(const void *x, const void *y) {
    const P *a = x, *b = y;
    if (a->v != b->v) return a->v < b->v ? -1 : 1;
    return a->i - b->i;
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(sizeof(long long) * n);
    P *p = malloc(sizeof(P) * n);
    char *keep = calloc(n, 1);
    for (int i = 0; i < n; i++) { scanf("%lld", &a[i]); p[i].v = a[i]; p[i].i = i; }
    qsort(p, n, sizeof(P), cmp);
    for (int k = 0; k < n; k++) if (k == 0 || p[k].v != p[k - 1].v) keep[p[k].i] = 1;   /* first index of each value */
    int first = 1;
    for (int i = 0; i < n; i++) if (keep[i]) { printf(first ? "%lld" : " %lld", a[i]); first = 0; }
    printf("\n");
    free(a); free(p); free(keep);
    return 0;
}
