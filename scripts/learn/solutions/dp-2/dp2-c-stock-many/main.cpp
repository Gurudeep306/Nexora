#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> p(n);
    for (auto& x : p) scanf("%lld", &x);
    long long hold = -p[0], freeCash = 0;
    for (int d = 1; d < n; d++) {
        long long h = max(hold, freeCash - p[d]);      // keep, or buy today
        long long f = max(freeCash, hold + p[d]);      // stay out, or sell today
        hold = h; freeCash = f;
    }
    printf("%lld\n", freeCash);
}
