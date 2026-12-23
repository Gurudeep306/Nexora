#include <bits/stdc++.h>
using namespace std;
const long long MOD = 1000000007;

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    vector<vector<long long>> cnt(n, vector<long long>(n, 0));
    for (int e = 0; e < m; e++) {
        int a, b;
        scanf("%d %d", &a, &b);
        cnt[a - 1][b - 1]++;
    }
    if (n == 1) { puts("1"); return 0; }
    int FULL = 1 << n, last = n - 1;
    vector<vector<long long>> ways(FULL, vector<long long>(n, 0));
    ways[1][0] = 1;
    for (int S = 1; S < FULL; S += 2) {
        if ((S >> last & 1) && S != FULL - 1) continue;  // the last city must come last
        for (int j = 0; j < n; j++) {
            long long w = ways[S][j];
            if (!w) continue;
            for (int k = 1; k < n; k++)
                if (cnt[j][k] && !(S >> k & 1)) {
                    long long& t = ways[S | 1 << k][k];
                    t = (t + w * cnt[j][k]) % MOD;
                }
        }
    }
    printf("%lld\n", ways[FULL - 1][last]);
}
