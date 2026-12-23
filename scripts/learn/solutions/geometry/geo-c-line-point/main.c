#include <stdio.h>

long long gcd(long long a, long long b) { return b == 0 ? a : gcd(b, a % b); }

void frac(long long p, long long q) {
    if (q < 0) { p = -p; q = -q; }
    long long g = gcd(p < 0 ? -p : p, q);
    p /= g; q /= g;
    if (q == 1) printf("%lld", p);
    else printf("%lld/%lld", p, q);
}

int main(void) {
    int q;
    if (scanf("%d", &q) != 1) return 0;
    while (q--) {
        long long ax, ay, bx, by, cx, cy, dx, dy;
        scanf("%lld %lld %lld %lld %lld %lld %lld %lld", &ax, &ay, &bx, &by, &cx, &cy, &dx, &dy);
        long long ux = bx - ax, uy = by - ay, vx = dx - cx, vy = dy - cy;
        long long den = ux * vy - uy * vx;                          /* cross(B - A, D - C) */
        if (den == 0) {
            int on = ux * (cy - ay) - uy * (cx - ax) == 0;          /* is C on line AB? */
            puts(on ? "SAME" : "PARALLEL");
            continue;
        }
        long long num = (cx - ax) * vy - (cy - ay) * vx;            /* cross(C - A, D - C) */
        /* X = A + (num / den)(B - A), written over the common denominator den */
        frac(ax * den + num * ux, den);
        putchar(' ');
        frac(ay * den + num * uy, den);
        putchar('\n');
    }
    return 0;
}
