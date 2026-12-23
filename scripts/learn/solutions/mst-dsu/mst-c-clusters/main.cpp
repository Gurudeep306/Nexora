#include <bits/stdc++.h>
using namespace std;

vector<int> parent_, sz;

int find(int x) {
    while (parent_[x] != x) { parent_[x] = parent_[parent_[x]]; x = parent_[x]; }
    return x;
}

int main() {
    int n, m, k;
    scanf("%d %d", &n, &m);
    vector<array<int, 3>> e(m);  // {w, u, v}
    for (auto &x : e) scanf("%d %d %d", &x[1], &x[2], &x[0]);
    scanf("%d", &k);
    sort(e.begin(), e.end());
    parent_.resize(n + 1);
    sz.assign(n + 1, 1);
    iota(parent_.begin(), parent_.end(), 0);
    int groups = n;
    for (auto [w, u, v] : e) {
        int a = find(u), b = find(v);
        if (a == b) continue;
        if (groups == k) { printf("%d\n", w); return 0; }
        if (sz[a] < sz[b]) swap(a, b);
        parent_[b] = a;
        sz[a] += sz[b];
        groups--;
    }
}
