#include <stdio.h>

static long long ways[20005];

int main(void) {
    int n, amt;
    if (scanf("%d %d", &n, &amt) != 2) return 0;
    const long long MOD = 1000000007LL;
    ways[0] = 1;                                     /* pay nothing */
    for (int i = 0; i < n; i++) {
        int v; scanf("%d", &v);                      /* coins outside: each combination counted once */
        for (int x = v; x <= amt; x++) ways[x] = (ways[x] + ways[x - v]) % MOD;   /* upwards: reuse allowed */
    }
    printf("%lld\n", ways[amt]);
    return 0;
}
