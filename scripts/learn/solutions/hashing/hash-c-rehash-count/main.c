#include <stdio.h>

int main(void) {
    long long c, a, b, n;
    if (scanf("%lld %lld %lld %lld", &c, &a, &b, &n) != 4) return 0;
    long long resizes = 0, moves = 0;
    for (;;) {
        long long s = c * a / b + 1;
        if (s > n) break;
        resizes++;
        moves += s;
        c *= 2;
    }
    printf("%lld %lld %lld\n", resizes, c, moves);
    return 0;
}
