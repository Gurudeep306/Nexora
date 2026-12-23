#include <stdio.h>

#define MAXN 20005
int n, par[MAXN], heavy[MAXN], head[MAXN], pos[MAXN], depth[MAXN], sz[MAXN];
int adj_start[MAXN + 1], adj_list[2 * MAXN], deg[MAXN + 1], order_[MAXN], stack_[MAXN];
int ea[MAXN], eb[MAXN];
long long val[MAXN];

/* Reads values and edges, then builds the heavy-light decomposition from root 1 without recursion. */
void read_tree(void) {
    for (int v = 1; v <= n; v++) scanf("%lld", &val[v]);
    for (int i = 0; i < n - 1; i++) { scanf("%d %d", &ea[i], &eb[i]); deg[ea[i]]++; deg[eb[i]]++; }
    adj_start[1] = 0;                                   /* adjacency in one array (CSR) */
    for (int v = 1; v <= n; v++) adj_start[v + 1] = adj_start[v] + deg[v];
    for (int v = 1; v <= n; v++) deg[v] = adj_start[v];
    for (int i = 0; i < n - 1; i++) { adj_list[deg[ea[i]]++] = eb[i]; adj_list[deg[eb[i]]++] = ea[i]; }
    int len = 0;
    order_[len++] = 1; par[1] = 1;
    for (int i = 0; i < len; i++) {                     /* BFS: parents before children */
        int v = order_[i];
        for (int k = adj_start[v]; k < adj_start[v + 1]; k++) {
            int u = adj_list[k];
            if (u != par[v]) { par[u] = v; depth[u] = depth[v] + 1; order_[len++] = u; }
        }
    }
    for (int v = 1; v <= n; v++) sz[v] = 1;
    for (int i = n - 1; i > 0; i--) sz[par[order_[i]]] += sz[order_[i]];
    for (int v = 1; v <= n; v++)                        /* heavy child = biggest subtree */
        for (int k = adj_start[v]; k < adj_start[v + 1]; k++) {
            int u = adj_list[k];
            if (u != par[v] && (heavy[v] == 0 || sz[u] > sz[heavy[v]])) heavy[v] = u;
        }
    int cur = 0, top = 0;
    stack_[top++] = 1;
    while (top > 0) {                                   /* each popped node starts a chain */
        int h = stack_[--top];
        for (int v = h; v; v = heavy[v]) {
            head[v] = h; pos[v] = cur++;
            for (int k = adj_start[v]; k < adj_start[v + 1]; k++) {
                int u = adj_list[k];
                if (u != par[v] && u != heavy[v]) stack_[top++] = u;
            }
        }
    }
}
long long b1[MAXN + 2], b2[MAXN + 2], acc;              /* two Fenwick trees: range add, range sum */
void upd(long long *b, int i, long long d) { for (i++; i <= n + 1; i += i & -i) b[i] += d; }
long long qry(const long long *b, int i) { long long s = 0; for (i++; i > 0; i -= i & -i) s += b[i]; return s; }
void range_add(int l, int r, long long x) { upd(b1, l, x); upd(b1, r + 1, -x); upd(b2, l, x * l); upd(b2, r + 1, -x * (r + 1)); }
long long prefix(int i) { return qry(b1, i) * (i + 1) - qry(b2, i); }   /* sum of positions 0..i */
void take(int l, int r) { acc += prefix(r) - (l ? prefix(l - 1) : 0); }

int main(void) {
    int q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    read_tree();
    for (int v = 1; v <= n; v++) range_add(pos[v], pos[v], val[v]);
    while (q--) {
        int t, a; long long b;
        scanf("%d %d %lld", &t, &a, &b);
        if (t == 1) { range_add(pos[a], pos[a] + sz[a] - 1, b); continue; }   /* the subtree is one range */
        acc = 0;
        {
            int u = a, v = (int)b;                       /* the O(log n) position ranges of the path */
            while (head[u] != head[v]) {
                if (depth[head[u]] < depth[head[v]]) { int t2 = u; u = v; v = t2; }
                take(pos[head[u]], pos[u]);
                u = par[head[u]];
            }
            if (depth[u] > depth[v]) { int t2 = u; u = v; v = t2; }
            take(pos[u], pos[v]);
        }
        printf("%lld\n", acc);
    }
    return 0;
}
