#include <stdio.h>

int main(void) {
    long long n;
    scanf("%lld", &n);
    long long c = 0;
    for (long long d = 1; d * d <= n; d++) {
        if (n % d == 0) c += (d * d == n) ? 1 : 2;   /* d and n/d, once if equal */
    }
    printf("%lld\n", c);
    return 0;
}
