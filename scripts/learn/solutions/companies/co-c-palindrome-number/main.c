#include <stdio.h>

int main(void) {
    long long n;
    if (scanf("%lld", &n) != 1) return 0;
    long long rev = 0;
    for (long long m = n; m > 0; m /= 10) rev = rev * 10 + m % 10;   /* work on a copy */
    printf("%s\n", rev == n ? "YES" : "NO");
    return 0;
}
