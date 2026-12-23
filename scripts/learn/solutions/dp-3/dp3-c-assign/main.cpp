#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<vector<long long>> c(n, vector<long long>(n));
    for (auto& r : c) for (auto& x : r) scanf("%lld", &x);
    int FULL = 1 << n;
    vector<long long> best(FULL, LLONG_MAX);
    best[0] = 0;
    for (int S = 1; S < FULL; S++) {
        int p = __builtin_popcount(S) - 1;              // the person who chose last
        for (int j = 0; j < n; j++)
            if (S >> j & 1) best[S] = min(best[S], best[S ^ (1 << j)] + c[p][j]);
    }
    printf("%lld\n", best[FULL - 1]);
}
