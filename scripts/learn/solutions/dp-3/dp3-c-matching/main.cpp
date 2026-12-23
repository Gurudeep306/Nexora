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
    vector<int> fr(n), any(n);                        // u left free / no condition on u
    for (int i = n - 1; i >= 0; i--) {
        int u = order[i], base = 0;
        for (int c : kids[u]) base += any[c];
        fr[u] = base;
        int best = base;
        for (int c : kids[u]) best = max(best, base - any[c] + fr[c] + 1);   // pair u with c
        any[u] = best;
    }
    printf("%d\n", any[0]);
}
