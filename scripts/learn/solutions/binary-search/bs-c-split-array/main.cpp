#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, k;
    scanf("%d %d", &n, &k);
    vector<long long> a(n);
    long long lo = 0, hi = 0;
    for (auto& x : a) { scanf("%lld", &x); lo = max(lo, x); hi += x; }
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2, cur = 0;
        int parts = 1;
        for (long long x : a) {
            if (cur + x > mid) { parts++; cur = 0; }
            cur += x;
        }
        if (parts <= k) hi = mid; else lo = mid + 1;
    }
    printf("%lld\n", lo);
}
