#include <bits/stdc++.h>
using namespace std;

vector<int> parent_;

int find(int x) {
    while (parent_[x] != x) { parent_[x] = parent_[parent_[x]]; x = parent_[x]; }
    return x;
}

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    vector<int> U(m), V(m), Wt(m), order(m);
    for (int i = 0; i < m; i++) scanf("%d %d %d", &U[i], &V[i], &Wt[i]);
    iota(order.begin(), order.end(), 0);
    sort(order.begin(), order.end(), [&](int a, int b) { return Wt[a] < Wt[b]; });
    parent_.resize(n + 1);
    iota(parent_.begin(), parent_.end(), 0);
    vector<vector<pair<int, int>>> tree(n + 1);
    vector<bool> inTree(m, false);
    long long W = 0;
    for (int i : order) {
        int a = find(U[i]), b = find(V[i]);
        if (a == b) continue;
        parent_[a] = b;
        inTree[i] = true;
        W += Wt[i];
        tree[U[i]].push_back({V[i], Wt[i]});
        tree[V[i]].push_back({U[i], Wt[i]});
    }
    // m1: largest edge on the tree path; m2: largest edge strictly smaller (-1 if none)
    int N = n + 1;
    vector<int> m1((size_t)N * N, -1), m2((size_t)N * N, -1);
    vector<int> st;
    vector<char> seen(N);
    for (int s = 1; s <= n; s++) {
        int *a1 = &m1[(size_t)s * N], *a2 = &m2[(size_t)s * N];
        fill(seen.begin(), seen.end(), 0);
        seen[s] = 1;
        st.assign(1, s);
        while (!st.empty()) {
            int u = st.back(); st.pop_back();
            for (auto [v, w] : tree[u]) {
                if (seen[v]) continue;
                seen[v] = 1;
                int x = a1[u], y = a2[u];
                if (w > x) { a1[v] = w; a2[v] = x; }
                else if (w < x) { a1[v] = x; a2[v] = max(w, y); }
                else { a1[v] = x; a2[v] = y; }
                st.push_back(v);
            }
        }
    }
    long long best = -1;
    for (int i = 0; i < m; i++) {
        if (inTree[i] || U[i] == V[i]) continue;
        int x = m1[(size_t)U[i] * N + V[i]], y = m2[(size_t)U[i] * N + V[i]];
        long long c;
        if (Wt[i] > x) c = W - x + Wt[i];
        else if (y >= 0) c = W - y + Wt[i];
        else continue;
        if (best < 0 || c < best) best = c;
    }
    printf("%lld\n", best);
}
