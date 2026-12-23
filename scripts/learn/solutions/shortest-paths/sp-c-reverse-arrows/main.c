#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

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
    int *to = malloc(sizeof(int) * (2 * m + 1)), *cost = malloc(sizeof(int) * (2 * m + 1));
    for (int i = 0; i < m; i++) {
        to[fill[eu[i]]] = ev[i]; cost[fill[eu[i]]++] = 0; /* along the arrow: free */
        to[fill[ev[i]]] = eu[i]; cost[fill[ev[i]]++] = 1; /* against it: one turn */
    }
    int *d = malloc(sizeof(int) * (n + 1));
    for (int u = 0; u <= n; u++) d[u] = INT_MAX;
    int cap = 4 * m + 2, *dq = malloc(sizeof(int) * cap), head = 0, size = 1;
    d[1] = 0;
    dq[0] = 1;
    while (size > 0) {
        int u = dq[head];
        head = (head + 1) % cap;
        size--;
        for (int e = start[u]; e < start[u + 1]; e++) {
            int v = to[e];
            if (d[u] + cost[e] < d[v]) {
                d[v] = d[u] + cost[e];
                if (cost[e] == 0) { head = (head - 1 + cap) % cap; dq[head] = v; }
                else dq[(head + size) % cap] = v;
                size++;
            }
        }
    }
    printf("%d\n", d[n] == INT_MAX ? -1 : d[n]);
    return 0;
}
