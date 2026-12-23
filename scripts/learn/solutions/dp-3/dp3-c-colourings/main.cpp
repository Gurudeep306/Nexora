#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
const ll MOD = 1000000007;

int main() {
    int n;
    scanf("%d", &n);
    vector<int> par(n, -1);
    vector<vector<int>> kids(n);
    for (int i = 1; i < n; i++) { scanf("%d", &par[i]); par[i]--; kids[par[i]].push_back(i); }
    vector<int> order = {0};
    for (size_t i = 0; i < order.size(); i++) for (int c : kids[order[i]]) order.push_back(c);
    vector<ll> white(n, 1), black(n, 1);
    for (int i = n - 1; i > 0; i--) {
        int u = order[i], p = par[u];
        white[p] = white[p] * ((white[u] + black[u]) % MOD) % MOD;   // white parent: child is free
        black[p] = black[p] * white[u] % MOD;                        // black parent: child is white
    }
    printf("%lld\n", (white[0] + black[0]) % MOD);
}
