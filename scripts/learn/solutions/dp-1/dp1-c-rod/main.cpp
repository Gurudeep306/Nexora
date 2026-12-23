#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; scanf("%d", &n);
    vector<long long> price(n + 1), best(n + 1, 0);
    for (int i = 1; i <= n; i++) scanf("%lld", &price[i]);
    for (int len = 1; len <= n; len++)
        for (int p = 1; p <= len; p++)              // the last piece has length p
            best[len] = max(best[len], price[p] + best[len - p]);
    printf("%lld\n", best[n]);
}
