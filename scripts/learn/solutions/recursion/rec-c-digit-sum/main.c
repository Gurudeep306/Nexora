#include <stdio.h>

long long ds(long long n) {
    if (n == 0) return 0;               /* base case */
    return n % 10 + ds(n / 10);         /* last digit + the rest */
}

int main(void) {
    int t;
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        long long n;
        scanf("%lld", &n);
        printf("%lld\n", ds(n));
    }
    return 0;
}
