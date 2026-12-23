#include <stdio.h>

int main(void) {
    const long long MOD = 1000000007LL;
    long long n;
    scanf("%lld", &n);
    long long a = 0, b = 1;            /* F(i), F(i + 1) */
    for (long long i = 0; i < n; i++) {
        long long c = (a + b) % MOD;
        a = b; b = c;
    }
    printf("%lld\n", a);
    return 0;
}
