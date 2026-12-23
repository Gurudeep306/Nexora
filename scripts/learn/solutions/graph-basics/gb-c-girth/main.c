#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int *eu = malloc(sizeof(int) * (m + 1)), *ev = malloc(sizeof(int) * (m + 1));
    int *start = calloc(n + 2, sizeof(int));
    for (int i = 0; i < m; i++) {
        scanf("%d %d", &eu[i], &ev[i]);
        start[eu[i] + 1]++;
        start[ev[i] + 1]++;
    }
    for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
    int *fill = malloc(sizeof(int) * (n + 2));
    for (int u = 0; u <= n + 1; u++) fill[u] = start[u];
    int *nb = malloc(sizeof(int) * (2 * m + 1));
    for (int i = 0; i < m; i++) {
        nb[fill[eu[i]]++] = ev[i];
        nb[fill[ev[i]]++] = eu[i];
    }
    const int INF = 1000000000;
    int best = INF;
    int *dist = malloc(sizeof(int) * (n + 1)), *par = malloc(sizeof(int) * (n + 1));
    int *q = malloc(sizeof(int) * (n + 1));
    for (int s = 1; s <= n; s++) {
        for (int u = 0; u <= n; u++) dist[u] = -1;
        int head = 0, tail = 0;
        dist[s] = 0;
        par[s] = 0;
        q[tail++] = s;
        while (head < tail) {
            int u = q[head++];
            if (2 * dist[u] + 1 >= best) break; /* nothing deeper can make a shorter loop */
            for (int k = start[u]; k < start[u + 1]; k++) {
                int v = nb[k];
                if (dist[v] == -1) { dist[v] = dist[u] + 1; par[v] = u; q[tail++] = v; }
                else if (par[u] != v && dist[u] + dist[v] + 1 < best) best = dist[u] + dist[v] + 1; /* waves meet */
            }
        }
    }
    printf("%d\n", best < INF ? best : -1);
    return 0;
}
