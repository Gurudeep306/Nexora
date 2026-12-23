#include <bits/stdc++.h>
using namespace std;

int main() {
    string s; int k;
    cin >> s >> k;
    int n = s.size();
    vector<vector<int>> cost(n, vector<int>(n, 0));
    for (int len = 2; len <= n; len++)
        for (int i = 0; i + len - 1 < n; i++) {
            int j = i + len - 1;
            cost[i][j] = (len > 2 ? cost[i + 1][j - 1] : 0) + (s[i] != s[j]);   // mismatched pairs
        }
    const int INF = 1e9;
    vector<int> best(n + 1, INF);
    best[0] = 0;
    for (int p = 1; p <= k; p++) {
        vector<int> nb(n + 1, INF);
        for (int j = p; j <= n; j++)
            for (int i = p - 1; i < j; i++)                    // last piece s[i..j-1]
                if (best[i] < INF) nb[j] = min(nb[j], best[i] + cost[i][j - 1]);
        best = nb;
    }
    cout << best[n] << "\n";
}
