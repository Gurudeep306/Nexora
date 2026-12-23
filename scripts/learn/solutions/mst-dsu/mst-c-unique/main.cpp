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
    vector<array<int, 3>> e(m);
    for (auto &x : e) scanf("%d %d %d", &x[1], &x[2], &x[0]);
    sort(e.begin(), e.end());
    parent_.resize(n + 1);
    sz.assign(n + 1, 1);
    iota(parent_.begin(), parent_.end(), 0);
    long long total = 0;
    bool unique = true;
    for (int i = 0, j; i < m; i = j) {
        for (j = i; j < m && e[j][0] == e[i][0]; j++) {}
        int cand = 0, used = 0;
        for (int k = i; k < j; k++) if (find(e[k][1]) != find(e[k][2])) cand++;  // count before any union
        for (int k = i; k < j; k++) {
            int a = find(e[k][1]), b = find(e[k][2]);
            if (a == b) continue;
            if (sz[a] < sz[b]) swap(a, b);
            parent_[b] = a;
            sz[a] += sz[b];
            used++;
            total += e[k][0];
        }
        if (cand > used) unique = false;
    }
    printf("%lld\n%s\n", total, unique ? "UNIQUE" : "NOT UNIQUE");
}
