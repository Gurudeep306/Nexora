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
        start[ev[i] + 1]++;
    }
    for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
    int *fill = malloc(sizeof(int) * (n + 2));
    for (int u = 0; u <= n + 1; u++) fill[u] = start[u];
    int *to = malloc(sizeof(int) * (2 * m + 1));
    long long *wt = malloc(sizeof(long long) * (2 * m + 1));
    for (int i = 0; i < m; i++) {
        to[fill[eu[i]]] = ev[i]; wt[fill[eu[i]]++] = ew[i];
        to[fill[ev[i]]] = eu[i]; wt[fill[ev[i]]++] = ew[i];
    }
    int *hop = malloc(sizeof(int) * (n + 1)), *q = malloc(sizeof(int) * (n + 1));
    long long *cost = malloc(sizeof(long long) * (n + 1));
    for (int u = 0; u <= n; u++) { hop[u] = -1; cost[u] = LLONG_MAX; }
    hop[1] = 0;
    cost[1] = 0;
    int head = 0, tail = 0;
    q[tail++] = 1;
    while (head < tail) {
        int u = q[head++];
        for (int k = start[u]; k < start[u + 1]; k++) {
            int v = to[k];
            if (hop[v] < 0) { hop[v] = hop[u] + 1; q[tail++] = v; }
            if (hop[v] == hop[u] + 1 && cost[u] + wt[k] < cost[v]) cost[v] = cost[u] + wt[k]; /* same layer: keep the cheapest */
        }
    }
    if (hop[n] < 0) printf("-1\n");
    else printf("%d %lld\n", hop[n], cost[n]);
    return 0;
}
