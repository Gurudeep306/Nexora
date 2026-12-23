#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<vector<pair<int, int>>> adj(n);
    for (int e = 0; e < n - 1; e++) {
        int a, b;
        scanf("%d %d", &a, &b);
        a--, b--;
        adj[a].push_back({b, 0});                     // along the road: no turn
        adj[b].push_back({a, 1});                     // against it: one turn
    }
    vector<int> par(n, -1), pc(n, 0), order = {0};
    vector<char> seen(n, 0);
    seen[0] = 1;
    for (size_t i = 0; i < order.size(); i++)
        for (auto [w, c] : adj[order[i]])
            if (!seen[w]) { seen[w] = 1; par[w] = order[i]; pc[w] = c; order.push_back(w); }
    vector<int> ans(n);
    ans[0] = 0;
    for (int i = 1; i < n; i++) ans[0] += pc[i];
    for (int i = 1; i < n; i++) {                     // move the capital from p to c
        int c = order[i];
        ans[c] = ans[par[c]] + (pc[c] == 0 ? 1 : -1);
    }
    int best = *min_element(ans.begin(), ans.end());
    string out;
    for (int i = 0; i < n; i++)
        if (ans[i] == best) out += (out.empty() ? "" : " ") + to_string(i + 1);
    printf("%d\n%s\n", best, out.c_str());
}
