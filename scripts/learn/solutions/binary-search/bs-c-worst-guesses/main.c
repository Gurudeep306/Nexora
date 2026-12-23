#include <stdio.h>

int main(void) {
    int t;
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        unsigned long long n;
        scanf("%llu", &n);
        int bits = 0;
        while (n) { bits++; n >>= 1; }
        printf("%d\n", bits);
    }
    return 0;
}
