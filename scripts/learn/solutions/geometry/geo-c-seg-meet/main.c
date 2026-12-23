#include <stdio.h>

typedef struct { long long x, y; } Pt;

long long orient(Pt a, Pt b, Pt c) { return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); }
long long mn(long long a, long long b) { return a < b ? a : b; }
long long mx(long long a, long long b) { return a > b ? a : b; }
/* P is on segment AB, given that it is on the line AB */
int in_box(Pt a, Pt b, Pt p) { return mn(a.x, b.x) <= p.x && p.x <= mx(a.x, b.x) && mn(a.y, b.y) <= p.y && p.y <= mx(a.y, b.y); }
int sgn(long long v) { return (v > 0) - (v < 0); }

int meet(Pt a, Pt b, Pt c, Pt d) {
    long long d1 = orient(a, b, c), d2 = orient(a, b, d), d3 = orient(c, d, a), d4 = orient(c, d, b);
    if (sgn(d1) * sgn(d2) < 0 && sgn(d3) * sgn(d4) < 0) return 1;   /* a proper crossing */
    return (d1 == 0 && in_box(a, b, c)) || (d2 == 0 && in_box(a, b, d)) || (d3 == 0 && in_box(c, d, a)) || (d4 == 0 && in_box(c, d, b));
}

int main(void) {
    int q;
    if (scanf("%d", &q) != 1) return 0;
    while (q--) {
        Pt a, b, c, d;
        scanf("%lld %lld %lld %lld %lld %lld %lld %lld", &a.x, &a.y, &b.x, &b.y, &c.x, &c.y, &d.x, &d.y);
        puts(meet(a, b, c, d) ? "YES" : "NO");
    }
    return 0;
}
