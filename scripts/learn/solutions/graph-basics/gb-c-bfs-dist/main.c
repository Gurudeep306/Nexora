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
    int *dist = malloc(sizeof(int) * (n + 1));
    for (int u = 0; u <= n; u++) dist[u] = -1;
    int *q = malloc(sizeof(int) * (n + 1));
    int head = 0, tail = 0;
    dist[1] = 0;
    q[tail++] = 1;
    while (head < tail) {
        int u = q[head++];
        for (int k = start[u]; k < start[u + 1]; k++) {
            int v = nb[k];
            if (dist[v] == -1) { /* first time seen = shortest */
                dist[v] = dist[u] + 1;
                q[tail++] = v;
            }
        }
    }
    for (int x = 1; x <= n; x++) printf("%d%c", dist[x], x == n ? '\n' : ' ');
    return 0;
}
