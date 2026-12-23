#include <stdio.h>

void bin(long long n) {
    if (n >= 2) bin(n / 2);     /* the higher digits first */
    putchar('0' + (int)(n % 2));
}

int main(void) {
    int t;
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        long long n;
        scanf("%lld", &n);
        bin(n);
        putchar('\n');
    }
    return 0;
}
