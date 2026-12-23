#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int r, c; cin >> r >> c;
    const long long MOD = 1000000007;
    vector<long long> dp(c, 0);
    for (int i = 0; i < r; i++) {
        string row; cin >> row;
        for (int j = 0; j < c; j++) {
            if (i == 0 && j == 0) dp[0] = 1;             // the start, if free (checked next)
            if (row[j] == '#') dp[j] = 0;                // no path through a block
            else if (j) dp[j] = (dp[j] + dp[j - 1]) % MOD;   // from above + from the left
        }
    }
    cout << dp[c - 1] << "\n";
}
