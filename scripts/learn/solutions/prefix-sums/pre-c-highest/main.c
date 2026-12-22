#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long alt = 0, best = 0;
    for (int i = 0; i < n; i++) {
        long long x;
        scanf("%lld", &x);
        alt += x;
        if (alt > best) best = alt;
    }
    printf("%lld\n", best);
    return 0;
}
