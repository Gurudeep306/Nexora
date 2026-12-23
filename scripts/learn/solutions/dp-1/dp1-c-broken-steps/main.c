#include <stdio.h>
#include <stdlib.h>

int main(void) {
    const long long MOD = 1000000007LL;
    int n, m;
    scanf("%d %d", &n, &m);
    char *broken = calloc(n + 1, 1);
    for (int i = 0; i < m; i++) { int b; scanf("%d", &b); broken[b] = 1; }
    long long *ways = calloc(n + 1, sizeof(long long));
    ways[0] = 1;
    for (int i = 1; i <= n; i++) {
        if (broken[i]) continue;                         /* nobody stands here */
        ways[i] = ways[i - 1];
        if (i >= 2) ways[i] = (ways[i] + ways[i - 2]) % MOD;
    }
    printf("%lld\n", ways[n]);
    free(broken); free(ways);
    return 0;
}
