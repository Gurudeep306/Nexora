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
    vector<array<int, 3>> e;  // {w, u, v}
    for (int i = 1; i <= n; i++) { int c; scanf("%d", &c); e.push_back({c, 0, i}); }  // node 0: ground water
    for (int i = 0; i < m; i++) { int u, v, w; scanf("%d %d %d", &u, &v, &w); e.push_back({w, u, v}); }
    sort(e.begin(), e.end());
    parent_.resize(n + 1);
    sz.assign(n + 1, 1);
    iota(parent_.begin(), parent_.end(), 0);
    long long total = 0;
    for (auto [w, u, v] : e) {
        int a = find(u), b = find(v);
        if (a == b) continue;
        if (sz[a] < sz[b]) swap(a, b);
        parent_[b] = a;
        sz[a] += sz[b];
        total += w;
    }
    printf("%lld\n", total);
}
