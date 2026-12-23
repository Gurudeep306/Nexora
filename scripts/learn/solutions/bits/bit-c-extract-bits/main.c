#include <stdio.h>

int main(void) {
    int t;
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        long long n;
        int i, j;
        scanf("%lld %d %d", &n, &i, &j);
        printf("%lld\n", (n >> i) & ((1LL << (j - i + 1)) - 1));
    }
    return 0;
}
