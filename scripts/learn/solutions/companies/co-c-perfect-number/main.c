#include <stdio.h>

int main(void) {
    long long n;
    if (scanf("%lld", &n) != 1) return 0;
    if (n < 2) { printf("NO\n"); return 0; }
    long long sum = 1;                                   /* 1 divides every n > 1 */
    for (long long d = 2; d * d <= n; d++)
        if (n % d == 0) { sum += d; if (d != n / d) sum += n / d; }   /* the pair d, n/d */
    printf("%s\n", sum == n ? "YES" : "NO");
    return 0;
}
