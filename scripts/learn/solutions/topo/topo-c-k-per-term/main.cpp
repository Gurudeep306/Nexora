#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m;
    cin >> n >> m;
    vector<int> need(n, 0);
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        need[v - 1] |= 1 << (u - 1);
    }
    int k;
    cin >> k;
    int full = (1 << n) - 1;
    vector<int> dp(1 << n, 99);
    dp[0] = 0;
    for (int mask = 0; mask <= full; mask++) {
        if (dp[mask] == 99) continue;
        int avail = 0;
        for (int x = 0; x < n; x++)
            if (!(mask >> x & 1) && (need[x] & mask) == need[x]) avail |= 1 << x;
        if (__builtin_popcount(avail) <= k) { // take everything that is free
            dp[mask | avail] = min(dp[mask | avail], dp[mask] + 1);
            continue;
        }
        for (int sub = avail; sub; sub = (sub - 1) & avail)
            if (__builtin_popcount(sub) == k) dp[mask | sub] = min(dp[mask | sub], dp[mask] + 1);
    }
    cout << dp[full] << '\n';
}
