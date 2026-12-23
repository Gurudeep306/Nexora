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
    parent_.resize(n + 1);
    sz.assign(n + 1, 1);
    iota(parent_.begin(), parent_.end(), 0);
    vector<pair<int, int>> ne;
    for (int i = 0; i < m; i++) {
        int a, b;
        char op[3];
        scanf("%d %2s %d", &a, op, &b);
        if (op[0] == '=') {
            a = find(a), b = find(b);
            if (a != b) {
                if (sz[a] < sz[b]) swap(a, b);
                parent_[b] = a;
                sz[a] += sz[b];
            }
        } else {
            ne.push_back({a, b});
        }
    }
    for (auto [a, b] : ne)
        if (find(a) == find(b)) { puts("NO"); return 0; }
    puts("YES");
}
