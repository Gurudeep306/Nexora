#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<vector<int>> ch(n);
    int root = 0;
    for (int i = 0; i < n; i++) { int p; cin >> p; if (p < 0) root = i; else ch[p].push_back(i); }
    vector<int> depth(n, 0), q = {root};               // BFS: a queue, no recursion
    int best = 0;
    for (size_t h = 0; h < q.size(); h++) {
        int u = q[h];
        best = max(best, depth[u]);
        for (int w : ch[u]) { depth[w] = depth[u] + 1; q.push_back(w); }
    }
    cout << best << "\n";
}
