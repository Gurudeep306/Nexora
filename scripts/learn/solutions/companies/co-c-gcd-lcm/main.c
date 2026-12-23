#include <stdio.h>

int main(void) {
    long long a, b;
    if (scanf("%lld %lld", &a, &b) != 2) return 0;
    long long x = a, y = b;
    while (y) { long long t = x % y; x = y; y = t; }   /* gcd(x, y) = gcd(y, x mod y) */
    printf("%lld %lld\n", x, a / x * b);               /* divide first: no overflow */
    return 0;
}
