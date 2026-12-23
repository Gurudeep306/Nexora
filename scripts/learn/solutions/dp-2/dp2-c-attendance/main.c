#include <stdio.h>

int main(void) {
    const long long MOD = 1000000007LL;
    long long n;
    scanf("%lld", &n);
    long long a0 = 1, a1 = 0, a2 = 0, b0 = 0, b1 = 0, b2 = 0;   /* [A so far][L at the end] */
    for (long long d = 0; d < n; d++) {
        long long noA = (a0 + a1 + a2) % MOD, oneA = (b0 + b1 + b2) % MOD;
        long long na0 = noA, na1 = a0, na2 = a1;              /* P, then L */
        long long nb0 = (noA + oneA) % MOD, nb1 = b0, nb2 = b1;   /* A or P, then L */
        a0 = na0; a1 = na1; a2 = na2; b0 = nb0; b1 = nb1; b2 = nb2;
    }
    printf("%lld\n", (a0 + a1 + a2 + b0 + b1 + b2) % MOD);
    return 0;
}
