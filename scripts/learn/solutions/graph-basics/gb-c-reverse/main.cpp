#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<vector<int>> rev(n + 1);
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        rev[v].push_back(u);  // u -> v becomes v -> u
    }
    string out;
    for (int v = 1; v <= n; v++) {
        sort(rev[v].begin(), rev[v].end());
        out += to_string(rev[v].size());
        for (int u : rev[v]) out += ' ' + to_string(u);
        out += '\n';
    }
    cout << out;
    return 0;
}
