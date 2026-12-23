#include <stdio.h>
#include <stdlib.h>

int main(void) {
    const long long MOD = 1000000007LL;
    int n, k;
    scanf("%d %d", &n, &k);
    int steps[10];
    for (int i = 0; i < k; i++) scanf("%d", &steps[i]);
    long long *ways = calloc(n + 1, sizeof(long long));
    ways[0] = 1;
    for (int i = 1; i <= n; i++)
        for (int j = 0; j < k; j++)
            if (steps[j] <= i) ways[i] = (ways[i] + ways[i - steps[j]]) % MOD;   /* last move */
    printf("%lld\n", ways[n]);
    free(ways);
    return 0;
}
