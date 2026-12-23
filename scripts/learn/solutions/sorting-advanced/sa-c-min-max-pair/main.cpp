#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    sort(a.begin(), a.end());
    long long best = LLONG_MIN;
    for (int i = 0; i < n / 2; i++) best = max(best, a[i] + a[n - 1 - i]);
    printf("%lld\n", best);
}
