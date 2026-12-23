#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    const long long MOD = 1000000007LL;
    long long *ways = calloc(n + 1, sizeof(long long));
    ways[0] = 1;
    long long window = 1;                                  /* ways[i-k .. i-1] */
    for (int i = 1; i <= n; i++) {
        ways[i] = window;
        window = (window + ways[i]) % MOD;
        if (i - k >= 0) window = (window - ways[i - k] + MOD) % MOD;   /* slide: drop the oldest */
    }
    printf("%lld\n", ways[n]);
    free(ways);
    return 0;
}
