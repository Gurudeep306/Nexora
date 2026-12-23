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
    int r, c;
    if (scanf("%d %d", &r, &c) != 2) return 0;
    static char g[32][40];
    for (int i = 0; i < r; i++) if (scanf("%39s", g[i]) != 1) return 0;
    const long long INF = 1000000000LL;
    flowInit(2 * r * c, 5 * r * c);  /* square v: in = 2v, out = 2v + 1 */
    int src = 0, snk = 0;
    const int dr[4] = {1, -1, 0, 0}, dc[4] = {0, 0, 1, -1};
    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++) {
            if (g[i][j] == '#') continue;
            int v = i * c + j;
            if (g[i][j] == 'S') src = 2 * v + 1;
            if (g[i][j] == 'E') snk = 2 * v;
            addArc(2 * v, 2 * v + 1, g[i][j] == '.' ? 1 : INF, 0);
            for (int d = 0; d < 4; d++) {
                int ii = i + dr[d], jj = j + dc[d];
                if (ii < 0 || ii >= r || jj < 0 || jj >= c || g[ii][jj] == '#') continue;
                if (g[i][j] == 'S' && g[ii][jj] == 'E') { puts("-1"); return 0; }
                addArc(2 * v + 1, 2 * (ii * c + jj), INF, 0);
            }
        }
    printf("%lld\n", maxflow(src, snk));
    return 0;
}
