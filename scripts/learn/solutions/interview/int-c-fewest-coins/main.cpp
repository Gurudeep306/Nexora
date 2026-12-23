#include <bits/stdc++.h>
using namespace std;

int main() {
    int m, A;
    cin >> m >> A;
    vector<int> coins(m);
    for (auto& c : coins) cin >> c;
    const int INF = INT_MAX / 2;
    vector<int> dp(A + 1, INF);   // dp[x] = fewest coins for amount x
    dp[0] = 0;
    for (int x = 1; x <= A; x++)
        for (int c : coins)
            if (c <= x && dp[x - c] + 1 < dp[x]) dp[x] = dp[x - c] + 1;   // c is the last coin
    cout << (dp[A] >= INF ? -1 : dp[A]) << '\n';
}
