#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <limits.h>

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int *eu = malloc(sizeof(int) * (m + 1)), *ev = malloc(sizeof(int) * (m + 1)), *ew = malloc(sizeof(int) * (m + 1));
    for (int i = 0; i < m; i++) scanf("%d %d %d", &eu[i], &ev[i], &ew[i]);
    int k;
    scanf("%d", &k);
    const long long INF = LLONG_MAX;
    long long *d = malloc(sizeof(long long) * (n + 1)), *nd = malloc(sizeof(long long) * (n + 1));
    for (int u = 0; u <= n; u++) d[u] = INF;
    d[1] = 0;
    for (int round = 0; round <= k; round++) { /* k + 1 flights at most */
        memcpy(nd, d, sizeof(long long) * (n + 1)); /* read only last round's prices */
        for (int i = 0; i < m; i++)
            if (d[eu[i]] != INF && d[eu[i]] + ew[i] < nd[ev[i]]) nd[ev[i]] = d[eu[i]] + ew[i];
        long long *tmp = d; d = nd; nd = tmp;
    }
    printf("%lld\n", d[n] == INF ? -1 : d[n]);
    return 0;
}
