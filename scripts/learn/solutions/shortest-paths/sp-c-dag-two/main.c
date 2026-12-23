#include <stdio.h>
#include <stdlib.h>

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
    for (int i = 0; i < len; i++)
        for (int e = start[order[i]]; e < start[order[i] + 1]; e++)
            if (--indeg[to[e]] == 0) order[len++] = to[e];
    long long *cost = calloc(n + 1, sizeof(long long));
    int *arrows = calloc(n + 1, sizeof(int));
    char *seen = calloc(n + 1, 1);
    seen[1] = 1;
    for (int i = 0; i < len; i++) {
        int u = order[i];
        if (!seen[u]) continue;
        for (int e = start[u]; e < start[u + 1]; e++) {
            int v = to[e], a = arrows[u] + 1;
            long long c = cost[u] + wt[e];
            /* compared weight first, then arrows */
            if (!seen[v] || c < cost[v] || (c == cost[v] && a < arrows[v])) { cost[v] = c; arrows[v] = a; seen[v] = 1; }
        }
    }
    if (seen[n]) printf("%lld %d\n", cost[n], arrows[n]);
    else printf("-1\n");
    return 0;
}
