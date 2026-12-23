#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; scanf("%d", &n);
    vector<long long> a(n), best(n);
    for (auto& x : a) scanf("%lld", &x);
    long long ans = 0;
    for (int i = 0; i < n; i++) {
        best[i] = a[i];                             // heaviest run ending exactly at i
        for (int j = 0; j < i; j++)
            if (a[j] < a[i]) best[i] = max(best[i], best[j] + a[i]);
        ans = max(ans, best[i]);
    }
    printf("%lld\n", ans);
}
