#include <stdio.h>
#include <string.h>

/* after the first step every value is at most 810, so a small array is the set */
static int seen[1000], stamp;

static long long next_value(long long x) { long long s = 0; for (; x; x /= 10) s += (x % 10) * (x % 10); return s; }

int main(void) {
    int q;
    if (scanf("%d", &q) != 1) return 0;
    while (q--) {
        long long x;
        scanf("%lld", &x);
        stamp++;
        x = (x == 1) ? 1 : next_value(x);          /* the start itself cannot recur once x <= 810 */
        while (x != 1 && seen[x] != stamp) { seen[x] = stamp; x = next_value(x); }
        puts(x == 1 ? "HAPPY" : "SAD");
    }
    return 0;
}
