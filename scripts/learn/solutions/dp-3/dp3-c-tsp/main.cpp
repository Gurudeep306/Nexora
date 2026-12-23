#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<vector<long long>> d(n, vector<long long>(n));
    for (auto& r : d) for (auto& x : r) scanf("%lld", &x);
    if (n == 1) { puts("0"); return 0; }
    const long long INF = LLONG_MAX / 4;
    int FULL = 1 << n;
    vector<vector<long long>> best(FULL, vector<long long>(n, INF));
    best[1][0] = 0;                                     // at city 0, visited {0}
    for (int S = 1; S < FULL; S += 2)                   // masks that contain city 0
        for (int j = 0; j < n; j++) {
            long long b = best[S][j];
            if (b >= INF) continue;
            for (int k = 1; k < n; k++)
                if (!(S >> k & 1)) {                    // fly to a new city k
                    long long& t = best[S | 1 << k][k];
                    t = min(t, b + d[j][k]);
                }
        }
    long long ans = INF;
    for (int j = 1; j < n; j++) ans = min(ans, best[FULL - 1][j] + d[j][0]);
    printf("%lld\n", ans);
}
