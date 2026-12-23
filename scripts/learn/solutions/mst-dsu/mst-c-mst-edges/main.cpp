#include <bits/stdc++.h>
using namespace std;

vector<int> parent_, sz;

int find(int x) {
    while (parent_[x] != x) { parent_[x] = parent_[parent_[x]]; x = parent_[x]; }
    return x;
}

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    vector<int> U(m), V(m), W(m), order(m);
    for (int i = 0; i < m; i++) scanf("%d %d %d", &U[i], &V[i], &W[i]);
    iota(order.begin(), order.end(), 0);
    stable_sort(order.begin(), order.end(), [&](int a, int b) { return W[a] < W[b]; });
    parent_.resize(n + 1);
    sz.assign(n + 1, 1);
    iota(parent_.begin(), parent_.end(), 0);
    long long total = 0;
    vector<int> picked;
    for (int i : order) {
        int a = find(U[i]), b = find(V[i]);
        if (a == b) continue;
        if (sz[a] < sz[b]) swap(a, b);
        parent_[b] = a;
        sz[a] += sz[b];
        total += W[i];
        picked.push_back(i + 1);
    }
    if ((int)picked.size() != n - 1) { puts("-1"); return 0; }
    sort(picked.begin(), picked.end());
    printf("%lld\n", total);
    for (size_t i = 0; i < picked.size(); i++) printf(i ? " %d" : "%d", picked[i]);
    printf("\n");
}
