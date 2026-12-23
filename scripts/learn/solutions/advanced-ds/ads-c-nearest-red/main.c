#include <stdio.h>

#define MAXN 20005
int n, adj_start[MAXN + 1], adj_list[2 * MAXN], deg[MAXN + 1], ea[MAXN], eb[MAXN];
int sz[MAXN], bpar[MAXN], queue_[MAXN], sv[MAXN], sp[MAXN], sd[MAXN], pieces[MAXN];
char removed[MAXN];

void read_tree(void) {
    for (int i = 0; i < n - 1; i++) { scanf("%d %d", &ea[i], &eb[i]); deg[ea[i]]++; deg[eb[i]]++; }
    adj_start[1] = 0;                                    /* adjacency in one array (CSR) */
    for (int v = 1; v <= n; v++) adj_start[v + 1] = adj_start[v] + deg[v];
    for (int v = 1; v <= n; v++) deg[v] = adj_start[v];
    for (int i = 0; i < n - 1; i++) { adj_list[deg[ea[i]]++] = eb[i]; adj_list[deg[eb[i]]++] = ea[i]; }
}
/* Finds the centroid of the piece that contains start (iteratively). */
int centroid_of(int start) {
    int len = 0;
    queue_[len++] = start; bpar[start] = 0;
    for (int i = 0; i < len; i++) {                      /* BFS over the piece */
        int v = queue_[i];
        for (int k = adj_start[v]; k < adj_start[v + 1]; k++) {
            int u = adj_list[k];
            if (u != bpar[v] && !removed[u]) { bpar[u] = v; queue_[len++] = u; }
        }
    }
    for (int i = len - 1; i >= 0; i--) {                 /* subtree sizes, children first */
        int v = queue_[i];
        sz[v] = 1;
        for (int k = adj_start[v]; k < adj_start[v + 1]; k++) {
            int u = adj_list[k];
            if (u != bpar[v] && !removed[u]) sz[v] += sz[u];
        }
    }
    int c = start;
    for (;;) {                                           /* walk towards a part bigger than half */
        int next = 0;
        for (int k = adj_start[c]; k < adj_start[c + 1]; k++) {
            int u = adj_list[k];
            if (u != bpar[c] && !removed[u] && sz[u] > len / 2) next = u;
        }
        if (!next) return c;
        c = next;
    }
}
/* BFS from v0 (parent p0, distance d0 from the centroid): nodes in sv, distances in sd. */
int bfs(int v0, int p0, int d0) {
    int len = 0;
    sv[len] = v0; sp[len] = p0; sd[len++] = d0;
    for (int i = 0; i < len; i++) {
        int v = sv[i];
        for (int k = adj_start[v]; k < adj_start[v + 1]; k++) {
            int w = adj_list[k];
            if (w != sp[i] && !removed[w]) { sv[len] = w; sp[len] = v; sd[len++] = sd[i] + 1; }
        }
    }
    return len;
}

#define LOGN 17
#define INF 1000000000
int anc_c[MAXN][LOGN], anc_d[MAXN][LOGN], anc_n[MAXN], best[MAXN];   /* (centroid ancestor, distance) */

void paint(int v) {
    for (int i = 0; i < anc_n[v]; i++) if (anc_d[v][i] < best[anc_c[v][i]]) best[anc_c[v][i]] = anc_d[v][i];
}

int main(void) {
    int m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    read_tree();
    int top = 0;
    pieces[top++] = 1;
    while (top > 0) {
        int c = centroid_of(pieces[--top]);
        int len = bfs(c, 0, 0);                          /* BFS from c over its piece */
        for (int i = 0; i < len; i++) { int v = sv[i]; anc_c[v][anc_n[v]] = c; anc_d[v][anc_n[v]++] = sd[i]; }
        removed[c] = 1;
        for (int e = adj_start[c]; e < adj_start[c + 1]; e++) if (!removed[adj_list[e]]) pieces[top++] = adj_list[e];
    }
    for (int v = 1; v <= n; v++) best[v] = INF;          /* best[c]: nearest red node to centroid c */
    paint(1);
    while (m--) {
        int t, v;
        scanf("%d %d", &t, &v);
        if (t == 1) paint(v);
        else {
            int r = INF;
            for (int i = 0; i < anc_n[v]; i++) if (best[anc_c[v][i]] + anc_d[v][i] < r) r = best[anc_c[v][i]] + anc_d[v][i];
            printf("%d\n", r);
        }
    }
    return 0;
}
