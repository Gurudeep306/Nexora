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
int size_;
long long seg[4 * MAXN], acc;                           /* iterative max segment tree over positions */
void take(int l, int r) {
    for (l += size_, r += size_ + 1; l < r; l >>= 1, r >>= 1) {
        if (l & 1) { if (seg[l] > acc) acc = seg[l]; l++; }
        if (r & 1) { --r; if (seg[r] > acc) acc = seg[r]; }
    }
}

int main(void) {
    int q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    read_tree();
    size_ = 1;
    while (size_ < n) size_ *= 2;
    for (int i = 0; i < 2 * size_; i++) seg[i] = -1;
    for (int v = 1; v <= n; v++) seg[size_ + pos[v]] = val[v];
    for (int i = size_ - 1; i > 0; i--) seg[i] = seg[2 * i] > seg[2 * i + 1] ? seg[2 * i] : seg[2 * i + 1];
    while (q--) {
        int t, a; long long b;
        scanf("%d %d %lld", &t, &a, &b);
        if (t == 1) {
            int i = size_ + pos[a];
            for (seg[i] = b, i >>= 1; i; i >>= 1) seg[i] = seg[2 * i] > seg[2 * i + 1] ? seg[2 * i] : seg[2 * i + 1];
            continue;
        }
        acc = -1;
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
