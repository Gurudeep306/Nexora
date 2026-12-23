#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int k; cin >> k;
    vector<vector<long long>> L(k);
    for (auto &l : L) { int m; cin >> m; l.resize(m); for (auto &x : l) cin >> x; }
    queue<pair<int, int>> q;                         // (list, position)
    for (int i = 0; i < k; i++) if (!L[i].empty()) q.push({i, 0});
    string out;
    while (!q.empty()) {
        auto [i, j] = q.front(); q.pop();
        if (!out.empty()) out += ' ';
        out += to_string(L[i][j]);
        if (j + 1 < (int)L[i].size()) q.push({i, j + 1});   // back of the line
    }
    cout << (out.empty() ? "EMPTY" : out) << "\n";
}
