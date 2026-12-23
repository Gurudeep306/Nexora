#include <limits.h>
#include <stdio.h>
#include <stdlib.h>

/* Dinic's max flow: build BFS levels from the source, then push blocking
   flow along level-increasing arcs; repeat until the sink is unreachable. */
static int fn, arcs, *head, *nxt, *to, *level, *it, *q;
static long long *cap;              /* arc i and i ^ 1 are a pair */

static void flowInit(int n, int maxArcs) {
    fn = n; arcs = 0;
    head = malloc(n * sizeof(int)); level = malloc(n * sizeof(int));
    it = malloc(n * sizeof(int)); q = malloc(n * sizeof(int));
    for (int v = 0; v < n; v++) head[v] = -1;
    nxt = malloc(2 * (maxArcs + 1) * sizeof(int)); to = malloc(2 * (maxArcs + 1) * sizeof(int));
    cap = malloc(2 * (maxArcs + 1) * sizeof(long long));
}

static void addArc(int u, int v, long long c, long long rc) {
    to[arcs] = v; cap[arcs] = c; nxt[arcs] = head[u]; head[u] = arcs++;
    to[arcs] = u; cap[arcs] = rc; nxt[arcs] = head[v]; head[v] = arcs++;
}

static int bfs(int s, int t) {
    for (int v = 0; v < fn; v++) level[v] = -1;
    int qh = 0, qt = 0;
    level[s] = 0; q[qt++] = s;
    while (qh < qt) {
        int u = q[qh++];
        for (int i = head[u]; i != -1; i = nxt[i])
            if (cap[i] > 0 && level[to[i]] < 0) { level[to[i]] = level[u] + 1; q[qt++] = to[i]; }
    }
    return level[t] >= 0;
}

static long long dfs(int u, int t, long long f) {
    if (u == t) return f;
    for (; it[u] != -1; it[u] = nxt[it[u]]) {
        int i = it[u], v = to[i];
        if (cap[i] <= 0 || level[v] != level[u] + 1) continue;
        long long d = dfs(v, t, f < cap[i] ? f : cap[i]);
        if (d > 0) { cap[i] -= d; cap[i ^ 1] += d; return d; }
    }
    return 0;
}

static long long maxflow(int s, int t) {
    long long flow = 0, d;
    while (bfs(s, t)) {
        for (int v = 0; v < fn; v++) it[v] = head[v];
        while ((d = dfs(s, t, LLONG_MAX)) > 0) flow += d;
    }
    return flow;
}

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int src = n, snk = n + 1;        /* source side = sky, sink side = ground */
    long long *a = malloc(n * sizeof(long long)), *b = malloc(n * sizeof(long long));
    for (int i = 0; i < n; i++) if (scanf("%lld", &a[i]) != 1) return 0;
    for (int i = 0; i < n; i++) if (scanf("%lld", &b[i]) != 1) return 0;
    flowInit(n + 2, 2 * n + m);
    for (int i = 0; i < n; i++) {
        addArc(src, i, b[i], 0);     /* cut when i is ground */
        addArc(i, snk, a[i], 0);     /* cut when i is sky */
    }
    for (int i = 0; i < m; i++) {
        int u, v; long long c;
        if (scanf("%d %d %lld", &u, &v, &c) != 3) return 0;
        addArc(u - 1, v - 1, c, c);  /* cut when u and v differ */
    }
    printf("%lld\n", maxflow(src, snk));
    return 0;
}
