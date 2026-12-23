#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int *eu = malloc(sizeof(int) * (m + 1)), *ev = malloc(sizeof(int) * (m + 1));
    long long *ew = malloc(sizeof(long long) * (m + 1));
    int *start = calloc(n + 2, sizeof(int));
    for (int i = 0; i < m; i++) {
        scanf("%d %d %lld", &eu[i], &ev[i], &ew[i]);
        start[eu[i] + 1]++;
    }
    for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
    int *fill = malloc(sizeof(int) * (n + 2));
    for (int u = 0; u <= n + 1; u++) fill[u] = start[u];
    int *to = malloc(sizeof(int) * (m + 1));
    long long *wt = malloc(sizeof(long long) * (m + 1));
    for (int i = 0; i < m; i++) {
        to[fill[eu[i]]] = ev[i]; wt[fill[eu[i]]++] = ew[i];
    }
    int *indeg = calloc(n + 1, sizeof(int)), *order = malloc(sizeof(int) * (n + 1)), len = 0;
    for (int i = 0; i < m; i++) indeg[ev[i]]++;
    for (int v = 1; v <= n; v++) if (indeg[v] == 0) order[len++] = v;
    for (int i = 0; i < len; i++) /* Kahn's algorithm */
        for (int e = start[order[i]]; e < start[order[i] + 1]; e++)
            if (--indeg[to[e]] == 0) order[len++] = to[e];
    const long long MOD = 1000000007LL, INF = LLONG_MAX;
    long long *d = malloc(sizeof(long long) * (n + 1)), *cnt = calloc(n + 1, sizeof(long long));
    for (int v = 0; v <= n; v++) d[v] = INF;
    d[1] = 0;
    cnt[1] = 1;
    for (int i = 0; i < len; i++) {
        int u = order[i];
        if (d[u] == INF) continue; /* not reachable from 1 */
        for (int e = start[u]; e < start[u + 1]; e++) {
            int v = to[e];
            long long nd = d[u] + wt[e];
            if (nd < d[v]) { d[v] = nd; cnt[v] = cnt[u]; }
            else if (nd == d[v]) cnt[v] = (cnt[v] + cnt[u]) % MOD;
        }
    }
    if (d[n] == INF) printf("-1\n");
    else printf("%lld %lld\n", d[n], cnt[n]);
    return 0;
}
