#include <stdio.h>

int main(void) {
    int t;
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        long long n, m;
        int i, j;
        scanf("%lld %lld %d %d", &n, &m, &i, &j);
        long long mask = ((1LL << (j - i + 1)) - 1) << i;
        printf("%lld\n", (n & ~mask) | (m << i));
    }
    return 0;
}
