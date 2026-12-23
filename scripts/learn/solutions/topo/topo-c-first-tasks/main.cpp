#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<int> ind(n + 1, 0);
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        ind[v]++; // one more arrow points into v
    }
    vector<int> res;
    for (int x = 1; x <= n; x++) if (ind[x] == 0) res.push_back(x);
    cout << res.size() << '\n';
    for (size_t i = 0; i < res.size(); i++) cout << res[i] << (i + 1 < res.size() ? ' ' : '\n');
}
