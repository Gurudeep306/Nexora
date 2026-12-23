#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; long long f;
    scanf("%d %lld", &n, &f);
    vector<long long> p(n);
    for (auto& x : p) scanf("%lld", &x);
    long long hold = -p[0], freeCash = 0;
    for (int d = 1; d < n; d++) {
        long long h = max(hold, freeCash - p[d]);          // keep, or buy
        long long g = max(freeCash, hold + p[d] - f);      // stay out, or sell and pay the fee
        hold = h; freeCash = g;
    }
    printf("%lld\n", freeCash);
}
