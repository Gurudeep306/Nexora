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
    int root = -1, odd = 0;
    for (int v = 1; v <= n; v++) {
        if (!deg[v]) continue;
        odd += deg[v] % 2;
        if (root == -1) root = find(v);
        else if (find(v) != root) { puts("none"); return 0; }
    }
    puts(odd == 0 ? "circuit" : odd == 2 ? "path" : "none");
}
