#include <stdio.h>

long long gcd(long long a, long long b) {
    if (b == 0) return a;          /* base case */
    return gcd(b, a % b);
}

int main(void) {
    int t;
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        long long a, b;
        scanf("%lld %lld", &a, &b);
        printf("%lld\n", gcd(a, b));
    }
    return 0;
}
