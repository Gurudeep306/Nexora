#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    long long L;
    scanf("%d %lld", &n, &L);
    vector<long long> a(n);
    long long lo = 1, hi = 1;
    for (auto& x : a) { scanf("%lld", &x); hi = max(hi, x); }
    while (lo < hi) {
        long long d = lo + (hi - lo) / 2, s = 0;
        for (long long x : a) s += (x + d - 1) / d;
        if (s <= L) hi = d; else lo = d + 1;
    }
    printf("%lld\n", lo);
}
