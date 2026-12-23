#include <stdio.h>

int main(void) {
    long long ox, oy, dx, dy, px, py;
    int q;
    if (scanf("%lld %lld %lld %lld %d", &ox, &oy, &dx, &dy, &q) != 5) return 0;
    long long ux = dx - ox, uy = dy - oy;          /* the direction you face */
    while (q--) {
        scanf("%lld %lld", &px, &py);
        long long d = ux * (px - ox) + uy * (py - oy);   /* dot product with O->P */
        puts(d > 0 ? "AHEAD" : d < 0 ? "BEHIND" : "SIDE");
    }
    return 0;
}
