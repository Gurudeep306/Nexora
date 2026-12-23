#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int *eu = malloc(sizeof(int) * (m + 1)), *ev = malloc(sizeof(int) * (m + 1));
    long long *ew = malloc(sizeof(long long) * (m + 1));
    int *start = calloc(n + 2, sizeof(int)), *ind = calloc(n + 1, sizeof(int));
    for (int i = 0; i < m; i++) {
        scanf("%d %d %lld", &eu[i], &ev[i], &ew[i]);
        start[eu[i] + 1]++;
        ind[ev[i]]++;
    }
    for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
    int *fill = malloc(sizeof(int) * (n + 2)), *nb = malloc(sizeof(int) * (m + 1));
    long long *wt = malloc(sizeof(long long) * (m + 1));
    for (int u = 0; u <= n + 1; u++) fill[u] = start[u];
    for (int i = 0; i < m; i++) {
        int j = fill[eu[i]]++;
        nb[j] = ev[i];
        wt[j] = ew[i];
    }
    int s;
    scanf("%d", &s);
    const long long INF = LLONG_MAX;
    long long *dist = malloc(sizeof(long long) * (n + 1));
    for (int i = 0; i <= n; i++) dist[i] = INF;
    dist[s] = 0;
    int *q = malloc(sizeof(int) * (n + 1));
    int head = 0, tail = 0;
    for (int x = 1; x <= n; x++) if (ind[x] == 0) q[tail++] = x;
    while (head < tail) {
        int u = q[head++];
        for (int j = start[u]; j < start[u + 1]; j++) {
            int v = nb[j];
            if (dist[u] != INF && dist[u] + wt[j] < dist[v]) dist[v] = dist[u] + wt[j]; // relax once
            if (--ind[v] == 0) q[tail++] = v;
        }
    }
    for (int v = 1; v <= n; v++) {
        if (dist[v] == INF) printf("INF");
        else printf("%lld", dist[v]);
        printf(v < n ? " " : "\n");
    }
    return 0;
}
