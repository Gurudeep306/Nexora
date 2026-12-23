#include <bits/stdc++.h>
using namespace std;

int n;
vector<vector<int>> adj;
vector<int> par, heavy, head, pos, depth, sz;

// Heavy-light decomposition from root 1, without recursion.
void decompose() {
    par.assign(n + 1, 0); heavy.assign(n + 1, 0); head.assign(n + 1, 0);
    pos.assign(n + 1, 0); depth.assign(n + 1, 0); sz.assign(n + 1, 1);
    vector<int> order = {1};
    par[1] = 1;
    for (size_t i = 0; i < order.size(); i++) {           // BFS: parents before children
        int v = order[i];
        for (int u : adj[v]) if (u != par[v]) { par[u] = v; depth[u] = depth[v] + 1; order.push_back(u); }
    }
    for (int i = n - 1; i > 0; i--) sz[par[order[i]]] += sz[order[i]];
    for (int v : order)                                     // heavy child = biggest subtree
        for (int u : adj[v]) if (u != par[v] && (!heavy[v] || sz[u] > sz[heavy[v]])) heavy[v] = u;
    int cur = 0;
    vector<int> stack = {1};
    while (!stack.empty()) {                                // each popped node starts a chain
        int h = stack.back(); stack.pop_back();
        for (int v = h; v; v = heavy[v]) {
            head[v] = h; pos[v] = cur++;
            for (int u : adj[v]) if (u != par[v] && u != heavy[v]) stack.push_back(u);
        }
    }
}
// Calls f(l, r) for the O(log n) position ranges that make up the path u-v.
template <class F> void forPath(int u, int v, F f) {
    while (head[u] != head[v]) {
        if (depth[head[u]] < depth[head[v]]) swap(u, v);
        f(pos[head[u]], pos[u]);
        u = par[head[u]];
    }
    if (depth[u] > depth[v]) swap(u, v);
    f(pos[u], pos[v]);
}
void readTree(vector<long long>& val) {
    val.assign(n + 1, 0);
    for (int v = 1; v <= n; v++) scanf("%lld", &val[v]);
    adj.assign(n + 1, {});
    for (int i = 0; i < n - 1; i++) { int a, b; scanf("%d %d", &a, &b); adj[a].push_back(b); adj[b].push_back(a); }
    decompose();
}

int size_;
vector<long long> seg;                                     // iterative max segment tree over positions
void setAt(int i, long long x) { for (seg[i += size_] = x; i >>= 1;) seg[i] = max(seg[2 * i], seg[2 * i + 1]); }
long long rangeMax(int l, int r) {
    long long best = -1;
    for (l += size_, r += size_ + 1; l < r; l >>= 1, r >>= 1) {
        if (l & 1) best = max(best, seg[l++]);
        if (r & 1) best = max(best, seg[--r]);
    }
    return best;
}

int main() {
    int q;
    scanf("%d %d", &n, &q);
    vector<long long> val;
    readTree(val);
    size_ = 1;
    while (size_ < n) size_ *= 2;
    seg.assign(2 * size_, -1);
    for (int v = 1; v <= n; v++) seg[size_ + pos[v]] = val[v];
    for (int i = size_ - 1; i > 0; i--) seg[i] = max(seg[2 * i], seg[2 * i + 1]);
    while (q--) {
        int t, a; long long b;
        scanf("%d %d %lld", &t, &a, &b);
        if (t == 1) setAt(pos[a], b);
        else {
            long long best = -1;
            forPath(a, (int)b, [&](int l, int r) { best = max(best, rangeMax(l, r)); });
            printf("%lld\n", best);
        }
    }
}
