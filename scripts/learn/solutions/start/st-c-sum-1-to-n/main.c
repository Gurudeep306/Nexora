#include <stdio.h>

int main(void) {
    int q;
    scanf("%d", &q);
    while (q--) {
        long long n;
        scanf("%lld", &n);
        printf("%lld\n", n * (n + 1) / 2);   /* n(n+1) fits in 64 bits */
    }
    return 0;
}
