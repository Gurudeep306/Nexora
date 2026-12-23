#include <stdio.h>

long long rev(long long n) {
    long long acc = 0;                       /* rev(n, acc) as a loop */
    while (n > 0) { acc = acc * 10 + n % 10; n /= 10; }
    return acc;
}

int main(void) {
    int t;
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        long long n;
        scanf("%lld", &n);
        printf("%lld\n", rev(n));
    }
    return 0;
}
