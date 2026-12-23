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
    vector<int> a(n, 0), b(n, 0);                     // the two longest chains down from each node
    int best = 0;
    for (int i = n - 1; i >= 0; i--) {
        int u = order[i];
        best = max(best, a[u] + b[u]);                // the path that turns at u
        if (u) {
            int p = par[u], x = a[u] + 1;
            if (x > a[p]) b[p] = a[p], a[p] = x;
            else if (x > b[p]) b[p] = x;
        }
    }
    printf("%d\n", best);
}
