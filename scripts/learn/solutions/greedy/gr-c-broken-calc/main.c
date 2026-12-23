#include <stdio.h>

int main(void) {
    int q;
    scanf("%d", &q);
    while (q--) {
        long long x, y, ops = 0;
        scanf("%lld %lld", &x, &y);
        while (y > x) { y = (y % 2 == 0) ? y / 2 : y + 1; ops++; }   /* walk back from Y */
        printf("%lld\n", ops + x - y);
    }
    return 0;
}
