#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

int main() {
    int n;
    scanf("%d", &n);
    vector<int> par(n, -1);
    vector<vector<int>> kids(n);
    for (int i = 1; i < n; i++) { scanf("%d", &par[i]); par[i]--; kids[par[i]].push_back(i); }
    vector<ll> f(n);
    for (auto& x : f) scanf("%lld", &x);
    vector<int> order = {0};                          // BFS order: parents before children
    for (size_t i = 0; i < order.size(); i++) for (int c : kids[order[i]]) order.push_back(c);
    vector<ll> take(n, 0), skip(n, 0);
    for (int i = n - 1; i >= 0; i--) {                // children before parents
        int u = order[i];
        take[u] += f[u];
        if (u) {
            take[par[u]] += skip[u];                  // u's boss comes: u stays home
            skip[par[u]] += max(take[u], skip[u]);    // boss stays home: u is free
        }
    }
    printf("%lld\n", max(take[0], skip[0]));
}
