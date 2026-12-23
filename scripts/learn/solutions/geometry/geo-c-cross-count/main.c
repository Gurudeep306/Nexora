#include <stdio.h>
#include <stdlib.h>

typedef struct { long long x, y; } Pt;

long long orient(Pt a, Pt b, Pt c) { return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); }
long long mn(long long a, long long b) { return a < b ? a : b; }
long long mx(long long a, long long b) { return a > b ? a : b; }
int in_box(Pt a, Pt b, Pt p) { return mn(a.x, b.x) <= p.x && p.x <= mx(a.x, b.x) && mn(a.y, b.y) <= p.y && p.y <= mx(a.y, b.y); }
int sgn(long long v) { return (v > 0) - (v < 0); }

int meet(Pt a, Pt b, Pt c, Pt d) {
    long long d1 = orient(a, b, c), d2 = orient(a, b, d), d3 = orient(c, d, a), d4 = orient(c, d, b);
    if (sgn(d1) * sgn(d2) < 0 && sgn(d3) * sgn(d4) < 0) return 1;   /* a proper crossing */
    return (d1 == 0 && in_box(a, b, c)) || (d2 == 0 && in_box(a, b, d)) || (d3 == 0 && in_box(c, d, a)) || (d4 == 0 && in_box(c, d, b));
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    Pt *a = malloc(n * sizeof(Pt)), *b = malloc(n * sizeof(Pt));
    for (int i = 0; i < n; i++) scanf("%lld %lld %lld %lld", &a[i].x, &a[i].y, &b[i].x, &b[i].y);
    long long total = 0;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (meet(a[i], b[i], a[j], b[j])) total++;
    printf("%lld\n", total);
    free(a); free(b);
    return 0;
}
