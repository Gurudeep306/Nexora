#include <stdio.h>
#include <limits.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long run = 0, low = LLONG_MAX;
    for (int i = 0; i < n; i++) {
        long long x;
        scanf("%lld", &x);
        run += x;
        if (run < low) low = run;
    }
    long long ans = 1 - low;
    printf("%lld\n", ans > 1 ? ans : 1);
    return 0;
}
