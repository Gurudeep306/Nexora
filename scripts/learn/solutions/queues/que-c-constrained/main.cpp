#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, k;
    scanf("%d %d", &n, &k);
    vector<long long> a(n), best(n);
    for (auto &x : a) scanf("%lld", &x);
    deque<int> d;                                   // indices, best values decreasing
    long long ans = LLONG_MIN;
    for (int i = 0; i < n; i++) {
        if (!d.empty() && d.front() < i - k) d.pop_front();
        best[i] = a[i] + (d.empty() ? 0 : max(0LL, best[d.front()]));   // extend, or start fresh
        while (!d.empty() && best[d.back()] <= best[i]) d.pop_back();
        d.push_back(i);
        ans = max(ans, best[i]);
    }
    printf("%lld\n", ans);
}
