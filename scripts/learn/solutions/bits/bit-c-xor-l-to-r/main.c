#include <stdio.h>
typedef unsigned long long ull;

static ull f(ull n) {                 /* 0 ^ 1 ^ ... ^ n, period 4 */
    switch (n % 4) {
        case 0: return n;
        case 1: return 1;
        case 2: return n + 1;
        default: return 0;
    }
}

int main(void) {
    int t;
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        ull l, r;
        scanf("%llu %llu", &l, &r);
        printf("%llu\n", f(r) ^ f(l - 1));
    }
    return 0;
}
