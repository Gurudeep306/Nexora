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

vector<long long> b1, b2;                                  // two Fenwick trees: range add, range sum
void upd(vector<long long>& b, int i, long long d) { for (i++; i <= n + 1; i += i & -i) b[i] += d; }
long long qry(const vector<long long>& b, int i) { long long s = 0; for (i++; i > 0; i -= i & -i) s += b[i]; return s; }
void rangeAdd(int l, int r, long long x) { upd(b1, l, x); upd(b1, r + 1, -x); upd(b2, l, x * l); upd(b2, r + 1, -x * (r + 1)); }
long long prefix(int i) { return qry(b1, i) * (i + 1) - qry(b2, i); }   // sum of positions 0..i

int main() {
    int q;
    scanf("%d %d", &n, &q);
    vector<long long> val;
    readTree(val);
    b1.assign(n + 2, 0); b2.assign(n + 2, 0);
    for (int v = 1; v <= n; v++) rangeAdd(pos[v], pos[v], val[v]);
    while (q--) {
        int t, a; long long b;
        scanf("%d %d %lld", &t, &a, &b);
        if (t == 1) rangeAdd(pos[a], pos[a] + sz[a] - 1, b);   // the subtree is one range
        else {
            long long s = 0;
            forPath(a, (int)b, [&](int l, int r) { s += prefix(r) - (l ? prefix(l - 1) : 0); });
            printf("%lld\n", s);
        }
    }
}
