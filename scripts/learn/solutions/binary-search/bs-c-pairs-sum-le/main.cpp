#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    long long k;
    scanf("%d %lld", &n, &k);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    sort(a.begin(), a.end());
    long long total = 0;
    for (int i = 0; i < n; i++) {
        auto j = upper_bound(a.begin() + i + 1, a.end(), k - a[i]);
        total += j - (a.begin() + i + 1);
    }
    printf("%lld\n", total);
}
