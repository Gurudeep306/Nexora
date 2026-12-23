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
    const long long INF = 1000000000000000LL;
    flowInit(2 * n + 2, n + 2 * m);  /* town v: in = 2v, out = 2v + 1 */
    for (int v = 1; v <= n; v++) {
        long long w;
        if (scanf("%lld", &w) != 1) return 0;
        addArc(2 * v, 2 * v + 1, (v == 1 || v == n) ? INF : w, 0);
    }
    int direct = 0;
    for (int i = 0; i < m; i++) {
        int u, v;
        if (scanf("%d %d", &u, &v) != 2) return 0;
        if ((u == 1 && v == n) || (u == n && v == 1)) direct = 1;
        addArc(2 * u + 1, 2 * v, INF, 0);
        addArc(2 * v + 1, 2 * u, INF, 0);
    }
    if (direct) puts("-1");
    else printf("%lld\n", maxflow(3, 2 * n));
    return 0;
}
