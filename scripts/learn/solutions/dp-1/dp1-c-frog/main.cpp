#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; scanf("%d", &n);
    vector<long long> h(n), cost(n, 0);
    for (auto& x : h) scanf("%lld", &x);
    for (int j = 1; j < n; j++) {
        cost[j] = cost[j - 1] + llabs(h[j] - h[j - 1]);                      // from j - 1
        if (j >= 2) cost[j] = min(cost[j], cost[j - 2] + llabs(h[j] - h[j - 2]));   // from j - 2
    }
    printf("%lld\n", cost[n - 1]);
}
