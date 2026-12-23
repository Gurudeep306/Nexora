#include <bits/stdc++.h>
using namespace std;

vector<int> parent_, sz;
int groups;

int find(int x) {
    while (parent_[x] != x) { parent_[x] = parent_[parent_[x]]; x = parent_[x]; }
    return x;
}

bool unite(int a, int b) {
    a = find(a), b = find(b);
    if (a == b) return false;
    if (sz[a] < sz[b]) swap(a, b);
    parent_[b] = a;
    sz[a] += sz[b];
    groups--;
    return true;
}

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    parent_.resize(n + 1);
    sz.assign(n + 1, 1);
    iota(parent_.begin(), parent_.end(), 0);
    groups = n;
    vector<array<int, 3>> rest;
    for (int i = 0; i < m; i++) {
        int u, v, w, b;
        scanf("%d %d %d %d", &u, &v, &w, &b);
        if (b) unite(u, v);  // already built: free
        else rest.push_back({w, u, v});
    }
    sort(rest.begin(), rest.end());
    long long total = 0;
    for (auto [w, u, v] : rest)
        if (unite(u, v)) total += w;
    printf("%lld\n", groups == 1 ? total : -1LL);
}
