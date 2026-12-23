#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<int> par(n, -1);
    vector<vector<int>> kids(n);
    for (int i = 1; i < n; i++) { scanf("%d", &par[i]); par[i]--; kids[par[i]].push_back(i); }
    vector<int> order = {0};
    for (size_t i = 0; i < order.size(); i++) for (int c : kids[order[i]]) order.push_back(c);
    vector<int> in(n, 1), out(n, 0);                  // guard at u / no guard at u
    for (int i = n - 1; i > 0; i--) {
        int u = order[i], p = par[u];
        in[p] += min(in[u], out[u]);                  // p watches the path to u
        out[p] += in[u];                              // u must watch it
    }
    printf("%d\n", min(in[0], out[0]));
}
