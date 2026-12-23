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
        if (__builtin_popcount(S) & 1) continue;
        int i = __builtin_ctz(S);                       // the lowest student needs a partner
        for (int j = i + 1; j < n; j++)
            if (S >> j & 1) best[S] = min(best[S], best[S ^ (1 << i) ^ (1 << j)] + c[i][j]);
    }
    printf("%lld\n", best[FULL - 1]);
}
