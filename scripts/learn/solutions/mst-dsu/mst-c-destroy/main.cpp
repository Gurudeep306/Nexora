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
    vector<int> eu(m), ev(m), order(m), ans(m);
    for (int i = 0; i < m; i++) scanf("%d %d", &eu[i], &ev[i]);
    for (auto &x : order) { scanf("%d", &x); x--; }
    parent_.resize(n + 1);
    sz.assign(n + 1, 1);
    iota(parent_.begin(), parent_.end(), 0);
    int groups = n;
    for (int k = m - 1; k >= 0; k--) {  // play the closures backwards
        ans[k] = groups;  // state after roads order[0..k] have closed
        int a = find(eu[order[k]]), b = find(ev[order[k]]);
        if (a == b) continue;
        if (sz[a] < sz[b]) swap(a, b);
        parent_[b] = a;
        sz[a] += sz[b];
        groups--;
    }
    string out;
    for (int k = 0; k < m; k++) {
        if (k) out += ' ';
        out += to_string(ans[k]);
    }
    puts(out.c_str());
}
