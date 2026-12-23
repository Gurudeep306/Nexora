#include <stdio.h>

static long long mx(long long x, long long y) { return x > y ? x : y; }
static long long mn(long long x, long long y) { return x < y ? x : y; }

int main(void) {
    long long ax1, ay1, ax2, ay2, bx1, by1, bx2, by2;
    if (scanf("%lld %lld %lld %lld %lld %lld %lld %lld", &ax1, &ay1, &ax2, &ay2, &bx1, &by1, &bx2, &by2) != 8) return 0;
    long long a = (ax2 - ax1) * (ay2 - ay1), b = (bx2 - bx1) * (by2 - by1);   /* up to 4e18 each */
    long long w = mx(0, mn(ax2, bx2) - mx(ax1, bx1));                          /* overlap, or 0 */
    long long h = mx(0, mn(ay2, by2) - mx(ay1, by1));
    printf("%lld\n", a - w * h + b);   /* subtract before adding so no step passes 2^63 */
    return 0;
}
