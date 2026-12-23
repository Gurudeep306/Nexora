#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, W; cin >> n >> W;
    vector<long long> dp(W + 1, 0);
    for (int i = 0; i < n; i++) {
        int w; long long v; cin >> w >> v;
        for (int c = W; c >= w; c--)                // downwards: each item once
            dp[c] = max(dp[c], dp[c - w] + v);      // leave it, or take it
    }
    cout << dp[W] << "\n";
}
