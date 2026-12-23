#include <stdio.h>
#include <stdlib.h>

int main(void) {
    const long long MOD = 1000000007LL;
    int k, x;
    scanf("%d %d", &k, &x);
    long long *ways = calloc(x + 1, sizeof(long long));
    ways[0] = 1;
    for (int i = 0; i < k; i++) {                   /* coins outside: each combination once */
        int c;
        scanf("%d", &c);
        for (int a = c; a <= x; a++) ways[a] = (ways[a] + ways[a - c]) % MOD;
    }
    printf("%lld\n", ways[x]);
    free(ways);
    return 0;
}
