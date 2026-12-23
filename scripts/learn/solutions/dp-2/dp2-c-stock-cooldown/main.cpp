#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> p(n);
    for (auto& x : p) scanf("%lld", &x);
    const long long NEG = LLONG_MIN / 4;
    long long hold = -p[0], sold = NEG, rest = 0;
    for (int d = 1; d < n; d++) {
        long long h = max(hold, rest - p[d]);   // keep, or buy after resting
        long long s = hold + p[d];              // sell what we held
        long long r = max(rest, sold);          // rest, or cool down after a sale
        hold = h; sold = s; rest = r;
    }
    printf("%lld\n", max(sold, rest));
}
