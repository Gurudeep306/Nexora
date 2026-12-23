#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    long long m;
    scanf("%d %lld", &n, &m);
    vector<long long> h(n);
    long long lo = 0, hi = 0;
    for (auto& x : h) { scanf("%lld", &x); hi = max(hi, x); }
    while (lo < hi) {
        long long mid = lo + (hi - lo + 1) / 2, got = 0;
        for (long long x : h) if (x > mid) got += x - mid;
        if (got >= m) lo = mid; else hi = mid - 1;
    }
    printf("%lld\n", lo);
}
