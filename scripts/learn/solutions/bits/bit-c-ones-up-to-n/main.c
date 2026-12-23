#include <stdio.h>

int main(void) {
    int t;
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        long long n;
        scanf("%lld", &n);
        long long m = n + 1, total = 0;
        for (int b = 0; (1LL << b) <= n; b++) {
            long long half = 1LL << b, cycle = half << 1;
            total += (m / cycle) * half;
            long long rest = m % cycle - half;
            if (rest > 0) total += rest;
        }
        printf("%lld\n", total);
    }
    return 0;
}
