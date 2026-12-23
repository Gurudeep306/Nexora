#include <stdio.h>
#include <stdlib.h>

int main(void) {
    const long long MOD = 1000000007LL;
    int n;
    scanf("%d", &n);
    long long *ways = calloc(n + 1, sizeof(long long));
    ways[0] = 1;
    for (int i = 1; i <= n; i++)
        for (int f = 1; f <= 6 && f <= i; f++)          /* the last throw showed f */
            ways[i] = (ways[i] + ways[i - f]) % MOD;
    printf("%lld\n", ways[n]);
    free(ways);
    return 0;
}
