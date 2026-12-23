#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> x(n), y(n), best(n, LLONG_MAX);
    for (int i = 0; i < n; i++) scanf("%lld %lld", &x[i], &y[i]);
    vector<bool> done(n, false);
    best[0] = 0;
    long long total = 0;
    for (int it = 0; it < n; it++) {
        int u = -1;
        for (int v = 0; v < n; v++)
            if (!done[v] && (u < 0 || best[v] < best[u])) u = v;
        done[u] = true;
        total += best[u];
        for (int v = 0; v < n; v++) {
            if (done[v]) continue;
            long long c = llabs(x[u] - x[v]) + llabs(y[u] - y[v]);  // computed on the fly
            if (c < best[v]) best[v] = c;
        }
    }
    printf("%lld\n", total);
}
