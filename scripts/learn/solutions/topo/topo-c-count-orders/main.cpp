#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m;
    cin >> n >> m;
    vector<int> need(n, 0);
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        need[v - 1] |= 1 << (u - 1); // u must be placed before v
    }
    vector<long long> dp(1 << n, 0);
    dp[0] = 1;
    for (int mask = 0; mask < (1 << n); mask++) {
        if (!dp[mask]) continue;
        for (int x = 0; x < n; x++) {
            if (!(mask >> x & 1) && (need[x] & mask) == need[x]) dp[mask | 1 << x] += dp[mask]; // place x next
        }
    }
    cout << dp[(1 << n) - 1] << '\n';
}
