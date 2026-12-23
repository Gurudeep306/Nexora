#include <stdio.h>
#include <stdlib.h>

int main(void) {
    const long long MOD = 1000000007LL;
    int n, t;
    scanf("%d %d", &n, &t);
    long long *ways = calloc(t + 1, sizeof(long long));
    ways[0] = 1;                                    /* the empty choice */
    for (int i = 0; i < n; i++) {
        int x;
        scanf("%d", &x);
        for (int s = t; s >= x; s--)                /* without x + with x */
            ways[s] = (ways[s] + ways[s - x]) % MOD;
    }
    printf("%lld\n", ways[t]);
    free(ways);
    return 0;
}
