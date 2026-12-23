#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, k;
    scanf("%d %d", &n, &k);
    vector<long long> p(n);
    for (auto& x : p) scanf("%lld", &x);
    vector<long long> prev(n, 0), cur(n, 0);             // best[t − 1][·], best[t][·]
    for (int t = 1; t <= k; t++) {
        long long bestBuy = prev[0] - p[0];
        cur[0] = 0;
        for (int d = 1; d < n; d++) {
            cur[d] = max(cur[d - 1], p[d] + bestBuy);     // rest, or sell today
            bestBuy = max(bestBuy, prev[d] - p[d]);       // buy on day d for a later sale
        }
        swap(prev, cur);
    }
    printf("%lld\n", prev[n - 1]);
}
