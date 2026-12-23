#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, m; cin >> n >> m;
    vector<long long> g(n), s(m);
    for (auto& x : g) cin >> x;
    for (auto& x : s) cin >> x;
    sort(g.begin(), g.end());
    sort(s.begin(), s.end());
    int i = 0;                                  // least greedy child still unhappy
    for (int j = 0; j < m && i < n; j++)
        if (s[j] >= g[i]) i++;                  // smallest cookie that is enough
    cout << i << "\n";
}
