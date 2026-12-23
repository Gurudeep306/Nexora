#include <stdio.h>

int main(void) {
    int t;
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        long long x;
        int k;
        scanf("%lld %d", &x, &k);
        printf("%lld %lld\n", x << k, x >> k);
    }
    return 0;
}
