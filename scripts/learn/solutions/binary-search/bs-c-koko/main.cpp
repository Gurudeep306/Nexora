#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    long long h;
    scanf("%d %lld", &n, &h);
    vector<long long> p(n);
    long long lo = 1, hi = 1;
    for (auto& x : p) { scanf("%lld", &x); hi = max(hi, x); }
    while (lo < hi) {
        long long k = lo + (hi - lo) / 2, hours = 0;
        for (long long x : p) hours += (x + k - 1) / k;
        if (hours <= h) hi = k; else lo = k + 1;
    }
    printf("%lld\n", lo);
}
