#include <stdio.h>

int main(void) {
    long long n;
    if (scanf("%lld", &n) != 1) return 0;
    long long z = 0;
    while (n > 0) { n /= 5; z += n; }   /* multiples of 5, of 25, of 125, ... */
    printf("%lld\n", z);
    return 0;
}
