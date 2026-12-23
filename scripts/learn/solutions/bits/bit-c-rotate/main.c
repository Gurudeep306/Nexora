#include <stdio.h>

int main(void) {
    int t;
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        unsigned x;
        long long k;
        scanf("%u %lld", &x, &k);
        k %= 32;
        unsigned ans = k ? (x << k) | (x >> (32 - k)) : x;
        printf("%u\n", ans);
    }
    return 0;
}
