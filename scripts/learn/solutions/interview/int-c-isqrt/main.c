#include <stdio.h>
#include <math.h>

int main(void) {
    int q;
    if (scanf("%d", &q) != 1) return 0;
    while (q--) {
        long long x;
        scanf("%lld", &x);
        long long r = (long long)sqrtl((long double)x);   /* a guess, maybe off by one */
        while (r > 0 && r * r > x) r--;                    /* correct it with exact integers */
        while ((r + 1) * (r + 1) <= x) r++;
        printf("%lld\n", r);
    }
    return 0;
}
