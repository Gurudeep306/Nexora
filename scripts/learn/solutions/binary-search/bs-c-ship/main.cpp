#include <bits/stdc++.h>
using namespace std;

int n, D;
vector<long long> w;

bool fits(long long cap) {
    int days = 1;
    long long load = 0;
    for (long long x : w) {
        if (load + x > cap) { days++; load = 0; }
        load += x;
    }
    return days <= D;
}

int main() {
    scanf("%d %d", &n, &D);
    w.resize(n);
    long long lo = 0, hi = 0;
    for (auto& x : w) { scanf("%lld", &x); lo = max(lo, x); hi += x; }
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        if (fits(mid)) hi = mid; else lo = mid + 1;
    }
    printf("%lld\n", lo);
}
