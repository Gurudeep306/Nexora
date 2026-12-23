#include <stdio.h>
#include <stdlib.h>

typedef struct { long long x, y; } Pt;

int upper(Pt p) { return p.y > 0 || (p.y == 0 && p.x > 0); }   /* angle in [0°, 180°) */

int cmp(const void *pa, const void *pb) {
    Pt a = *(const Pt *)pa, b = *(const Pt *)pb;
    int ha = upper(a), hb = upper(b);
    if (ha != hb) return ha ? -1 : 1;                          /* the upper half comes first */
    long long c = a.x * b.y - a.y * b.x;
    if (c != 0) return c > 0 ? -1 : 1;                         /* b counter-clockwise from a: a first */
    long long da = a.x * a.x + a.y * a.y, db = b.x * b.x + b.y * b.y;
    return (da > db) - (da < db);                              /* same direction: nearer first */
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    Pt *p = malloc(n * sizeof(Pt));
    for (int i = 0; i < n; i++) scanf("%lld %lld", &p[i].x, &p[i].y);
    qsort(p, n, sizeof(Pt), cmp);
    for (int i = 0; i < n; i++) printf("%lld %lld\n", p[i].x, p[i].y);
    free(p);
    return 0;
}
