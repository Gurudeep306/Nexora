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
    int *d = malloc(sizeof(int) * (n + 1));
    for (int u = 0; u <= n; u++) d[u] = INT_MAX;
    /* a ring buffer as the deque */
    int cap = 2 * m + 2, *dq = malloc(sizeof(int) * cap), head = 0, size = 1;
    d[1] = 0;
    dq[0] = 1;
    while (size > 0) {
        int u = dq[head];
        head = (head + 1) % cap;
        size--;
        for (int e = start[u]; e < start[u + 1]; e++) {
            int v = to[e], w = (int)wt[e];
            if (d[u] + w < d[v]) {
                d[v] = d[u] + w;
                if (w == 0) { head = (head - 1 + cap) % cap; dq[head] = v; } /* same distance: front */
                else dq[(head + size) % cap] = v;                            /* one more: back */
                size++;
            }
        }
    }
    for (int u = 1; u <= n; u++) printf("%d%c", d[u] == INT_MAX ? -1 : d[u], u == n ? '\n' : ' ');
    return 0;
}
