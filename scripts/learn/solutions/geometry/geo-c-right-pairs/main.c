#include <stdio.h>
#include <stdlib.h>

typedef struct { long long x, y; } D;

long long gcd(long long a, long long b) { return b == 0 ? a : gcd(b, a % b); }
long long labs_(long long a) { return a < 0 ? -a : a; }

int cmp(const void *pa, const void *pb) {
    const D *a = pa, *b = pb;
    if (a->x != b->x) return a->x < b->x ? -1 : 1;
    return (a->y > b->y) - (a->y < b->y);
}

/* how many directions equal (x, y): two binary searches in the sorted array */
long long count(D *d, int n, long long x, long long y) {
    D t = {x, y};
    int lo = 0, hi = n;
    while (lo < hi) { int m = (lo + hi) / 2; if (cmp(&d[m], &t) < 0) lo = m + 1; else hi = m; }
    int first = lo;
    hi = n;
    while (lo < hi) { int m = (lo + hi) / 2; if (cmp(&d[m], &t) <= 0) lo = m + 1; else hi = m; }
    return lo - first;
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    D *d = malloc(n * sizeof(D));
    for (int i = 0; i < n; i++) {
        long long x, y;
        scanf("%lld %lld", &x, &y);
        long long g = gcd(labs_(x), labs_(y));
        d[i].x = x / g; d[i].y = y / g;            /* the direction, as a reduced vector */
    }
    qsort(d, n, sizeof(D), cmp);
    long long total = 0;
    for (int i = 0; i < n; i++) total += count(d, n, -d[i].y, d[i].x);   /* 90° counter-clockwise */
    printf("%lld\n", total);
    free(d);
    return 0;
}
