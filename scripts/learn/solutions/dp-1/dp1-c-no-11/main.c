#include <stdio.h>

int main(void) {
    const long long MOD = 1000000007LL;
    int n;
    scanf("%d", &n);
    long long end0 = 1, end1 = 1;          /* length 1: "0" and "1" */
    for (int i = 2; i <= n; i++) {
        long long n0 = (end0 + end1) % MOD; /* a 0 may follow anything */
        long long n1 = end0;                /* a 1 only after a 0 */
        end0 = n0; end1 = n1;
    }
    printf("%lld\n", (end0 + end1) % MOD);
    return 0;
}
