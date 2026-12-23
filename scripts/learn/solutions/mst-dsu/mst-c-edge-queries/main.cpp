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
    vector<array<int, 3>> e(m);
    for (auto &x : e) scanf("%d %d %d", &x[1], &x[2], &x[0]);
    sort(e.begin(), e.end());
    parent_.resize(n + 1);
    iota(parent_.begin(), parent_.end(), 0);
    vector<vector<pair<int, int>>> tree(n + 1);
    long long W = 0;
    for (auto [w, u, v] : e) {
        int a = find(u), b = find(v);
        if (a == b) continue;
        parent_[a] = b;
        W += w;
        tree[u].push_back({v, w});
        tree[v].push_back({u, w});
    }
    vector<vector<int>> mx(n + 1, vector<int>(n + 1, -1));
    vector<int> st;
    for (int s = 1; s <= n; s++) {
        auto &row = mx[s];
        row[s] = 0;
        st.assign(1, s);
        while (!st.empty()) {
            int u = st.back(); st.pop_back();
            for (auto [v, w] : tree[u])
                if (row[v] < 0) { row[v] = max(row[u], w); st.push_back(v); }
        }
    }
    int q;
    scanf("%d", &q);
    string out;
    while (q--) {
        int a, b, w;
        scanf("%d %d %d", &a, &b, &w);
        int big = mx[a][b];  // largest edge on the loop the new road would close
        out += to_string(w < big ? W - big + w : W);
        out += '\n';
    }
    fputs(out.c_str(), stdout);
}
