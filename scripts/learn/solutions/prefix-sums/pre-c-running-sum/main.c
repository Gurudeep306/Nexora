#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long run = 0;
    for (int i = 0; i < n; i++) {
        long long x;
        scanf("%lld", &x);
        run += x;
        printf(i + 1 < n ? "%lld " : "%lld\n", run);
    }
    return 0;
}
