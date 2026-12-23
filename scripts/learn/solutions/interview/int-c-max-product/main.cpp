#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    long long hi = a[0], lo = a[0], best = a[0];   // largest and smallest product ending here
    for (int i = 1; i < n; i++) {
        long long x = a[i], p = hi * x, q = lo * x;
        hi = max({x, p, q});                       // both from the old values
        lo = min({x, p, q});
        best = max(best, hi);
    }
    cout << best << '\n';
}
