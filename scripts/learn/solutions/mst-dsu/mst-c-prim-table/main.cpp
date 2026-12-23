#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<vector<int>> a(n, vector<int>(n));
    for (auto &row : a) for (auto &x : row) scanf("%d", &x);
    vector<long long> best(n, LLONG_MAX);
    vector<bool> done(n, false);
    best[0] = 0;
    long long total = 0;
    for (int it = 0; it < n; it++) {
        int u = -1;
        for (int v = 0; v < n; v++)  // the cheapest building to attach next
            if (!done[v] && (u < 0 || best[v] < best[u])) u = v;
        done[u] = true;
        total += best[u];
        for (int v = 0; v < n; v++)
            if (!done[v] && a[u][v] < best[v]) best[v] = a[u][v];
    }
    printf("%lld\n", total);
}
