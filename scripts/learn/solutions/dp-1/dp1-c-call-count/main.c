#include <stdio.h>

int main(void) {
    const long long MOD = 1000000007LL;
    long long n;
    scanf("%lld", &n);
    long long a = 1, b = 1;            /* C(i), C(i + 1) */
    for (long long i = 0; i < n; i++) {
        long long c = (1 + a + b) % MOD;   /* the call itself + both subtrees */
        a = b; b = c;
    }
    printf("%lld\n", a);
    return 0;
}
