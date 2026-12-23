#include <stdio.h>
#include <stdlib.h>

typedef struct { long long d; int u; } H;
static H *h;
static int sz;

static void push(long long d, int u) {
    int i = sz++;
    h[i].d = d; h[i].u = u;
    while (i > 0 && h[(i - 1) / 2].d > h[i].d) { H t = h[i]; h[i] = h[(i - 1) / 2]; h[(i - 1) / 2] = t; i = (i - 1) / 2; }
}

static H pop(void) {
    H top = h[0];
    h[0] = h[--sz];
    int i = 0;
    for (;;) {
        int l = 2 * i + 1, r = l + 1, s = i;
        if (l < sz && h[l].d < h[s].d) s = l;
        if (r < sz && h[r].d < h[s].d) s = r;
        if (s == i) break;
        H t = h[i]; h[i] = h[s]; h[s] = t; i = s;
    }
    return top;
}

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int *eu = malloc(sizeof(int) * (m + 1)), *ev = malloc(sizeof(int) * (m + 1));
    long long *ew = malloc(sizeof(long long) * (m + 1));
    int *start = calloc(n + 2, sizeof(int));
    for (int i = 0; i < m; i++) { scanf("%d %d %lld", &eu[i], &ev[i], &ew[i]); start[eu[i] + 1]++; start[ev[i] + 1]++; }
    for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];   /* roads of u: to/cost[start[u] .. start[u+1]) */
    int *fill = malloc(sizeof(int) * (n + 2)), *to = malloc(sizeof(int) * (2 * m + 1));
    long long *cost = malloc(sizeof(long long) * (2 * m + 1));
    for (int u = 0; u <= n + 1; u++) fill[u] = start[u];
    for (int i = 0; i < m; i++) {
        to[fill[eu[i]]] = ev[i]; cost[fill[eu[i]]++] = ew[i];
        to[fill[ev[i]]] = eu[i]; cost[fill[ev[i]]++] = ew[i];
    }
    long long *dist = malloc(sizeof(long long) * (n + 1));
    for (int u = 0; u <= n; u++) dist[u] = -1;                   /* -1 = not reached yet */
    h = malloc(sizeof(H) * (2 * m + 2));
    dist[1] = 0; push(0, 1);
    while (sz > 0) {
        H t = pop();
        if (t.d > dist[t.u]) continue;                           /* an old entry: skip */
        for (int k = start[t.u]; k < start[t.u + 1]; k++) {
            long long nd = t.d + cost[k];
            if (dist[to[k]] < 0 || nd < dist[to[k]]) { dist[to[k]] = nd; push(nd, to[k]); }
        }
    }
    printf("%lld\n", dist[n]);
    return 0;
}
