#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    long long C, r, tokens, last = 0;
    int q;
    scanf("%lld %lld %d", &C, &r, &q);
    tokens = C;
    while (q--) {
        long long t, c; scanf("%lld %lld", &t, &c);
        long long filled = tokens + (t - last) * r;    /* refill lazily, capped at C */
        tokens = filled < C ? filled : C;
        last = t;
        if (tokens >= c) { tokens -= c; puts("true"); }
        else puts("false");
    }
    return 0;
}
