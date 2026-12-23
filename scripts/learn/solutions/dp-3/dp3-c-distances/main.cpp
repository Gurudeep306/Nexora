#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

int main() {
    int n;
    scanf("%d", &n);
    vector<int> par(n, -1);
    vector<vector<int>> kids(n);
    for (int i = 1; i < n; i++) { scanf("%d", &par[i]); par[i]--; kids[par[i]].push_back(i); }
    vector<int> order = {0};
    for (size_t i = 0; i < order.size(); i++) for (int c : kids[order[i]]) order.push_back(c);
    vector<ll> sz(n, 1), down(n, 0), ans(n);
    for (int i = n - 1; i > 0; i--) {                 // children first
        int u = order[i], p = par[u];
        sz[p] += sz[u];
        down[p] += down[u] + sz[u];
    }
    ans[0] = down[0];
    for (int i = 1; i < n; i++) {                     // parents first: move the root to c
        int c = order[i];
        ans[c] = ans[par[c]] - sz[c] + (n - sz[c]);
    }
    string out;
    for (int i = 0; i < n; i++) out += (i ? " " : "") + to_string(ans[i]);
    puts(out.c_str());
}
