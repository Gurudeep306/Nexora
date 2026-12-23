#include <bits/stdc++.h>
using namespace std;

vector<int> parent_;
int find(int x) {
    while (parent_[x] != x) { parent_[x] = parent_[parent_[x]]; x = parent_[x]; }
    return x;
}

int main() {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    parent_.resize(n + 1);
    iota(parent_.begin(), parent_.end(), 0);
    vector<int> deg(n + 1, 0);
    for (int i = 0; i < m; i++) {
        int u, v;
        if (scanf("%d %d", &u, &v) != 2) return 0;
        deg[u]++; deg[v]++;
        parent_[find(u)] = find(v);
    }
    vector<int> odd(n + 1, 0);
    vector<char> used(n + 1, 0);
    for (int v = 1; v <= n; v++) if (deg[v]) { used[find(v)] = 1; odd[find(v)] += deg[v] % 2; }
    long long ans = 0;
    for (int r = 1; r <= n; r++) if (used[r]) ans += max(1, odd[r] / 2);
    printf("%lld\n", ans);
}
