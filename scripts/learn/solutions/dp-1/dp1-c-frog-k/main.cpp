#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, k; scanf("%d %d", &n, &k);
    vector<long long> h(n), cost(n, LLONG_MAX);
    for (auto& x : h) scanf("%lld", &x);
    cost[0] = 0;
    for (int j = 1; j < n; j++)
        for (int i = max(0, j - k); i < j; i++)                 // the last jump came from i
            cost[j] = min(cost[j], cost[i] + llabs(h[j] - h[i]));
    printf("%lld\n", cost[n - 1]);
}
