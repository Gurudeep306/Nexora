#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
const ll NEG = LLONG_MIN / 4;

int main() {
    int n, K;
    scanf("%d %d", &n, &K);
    vector<int> par(n, -1);
    vector<vector<int>> kids(n);
    for (int i = 1; i < n; i++) { scanf("%d", &par[i]); par[i]--; kids[par[i]].push_back(i); }
    vector<ll> val(n);
    for (auto& x : val) scanf("%lld", &x);
    vector<int> order = {0};
    for (size_t i = 0; i < order.size(); i++) for (int c : kids[order[i]]) order.push_back(c);
    vector<vector<ll>> dp(n);                         // dp[u][j]: j rooms, u open, connected
    for (int i = n - 1; i >= 0; i--) {
        int u = order[i];
        vector<ll> cur = {NEG, val[u]};
        for (int c : kids[u]) {
            vector<ll>& dc = dp[c];
            int lim = min((int)cur.size() - 1 + (int)dc.size() - 1, K);
            vector<ll> nw(lim + 1, NEG);
            for (int a = 1; a < (int)cur.size() && a <= lim; a++) nw[a] = cur[a];   // skip the child
            for (int a = 1; a < (int)cur.size(); a++) {
                if (cur[a] == NEG) continue;
                for (int b = 1; b < (int)dc.size() && a + b <= lim; b++)
                    if (dc[b] != NEG) nw[a + b] = max(nw[a + b], cur[a] + dc[b]);
            }
            cur.swap(nw);
            vector<ll>().swap(dc);                    // free the child's table
        }
        dp[u].swap(cur);
    }
    printf("%lld\n", dp[0][K]);
}
