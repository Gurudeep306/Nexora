#include <stdio.h>
#include <stdlib.h>

int main(void) {
    const long long MOD = 1000000007LL;
    int k, x, coins[100];
    scanf("%d %d", &k, &x);
    for (int i = 0; i < k; i++) scanf("%d", &coins[i]);
    long long *ways = calloc(x + 1, sizeof(long long));
    ways[0] = 1;
    for (int a = 1; a <= x; a++)                    /* amounts outside: any coin can be last */
        for (int i = 0; i < k; i++)
            if (coins[i] <= a) ways[a] = (ways[a] + ways[a - coins[i]]) % MOD;
    printf("%lld\n", ways[x]);
    free(ways);
    return 0;
}
