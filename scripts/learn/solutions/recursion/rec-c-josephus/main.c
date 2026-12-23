#include <stdio.h>

int main(void) {
    long long n, k;
    if (scanf("%lld %lld", &n, &k) != 2) return 0;
    long long j = 0;                                   /* J(1) = 0 */
    for (long long m = 2; m <= n; m++) j = (j + k) % m;   /* J(m) from J(m - 1), bottom-up */
    printf("%lld\n", j + 1);
    return 0;
}
