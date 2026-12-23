#include <stdio.h>
#include <stdlib.h>

typedef struct { long long v; int c; } P;
int cmpv(const void *a, const void *b) {
    long long x = *(const long long *)a, y = *(const long long *)b;
    return (x > y) - (x < y);
}
int cmpp(const void *a, const void *b) {
    const P *x = a, *y = b;
    if (x->c != y->c) return y->c - x->c;          /* more frequent first */
    return (x->v > y->v) - (x->v < y->v);           /* then smaller value */
}

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    qsort(a, n, sizeof(long long), cmpv);
    P *p = malloc(sizeof(P) * n);
    int d = 0;
    for (int i = 0; i < n;) { int j = i; while (j < n && a[j] == a[i]) j++; p[d].v = a[i]; p[d].c = j - i; d++; i = j; }
    qsort(p, d, sizeof(P), cmpp);
    for (int i = 0; i < k; i++) printf(i + 1 < k ? "%lld " : "%lld\n", p[i].v);
    return 0;
}
