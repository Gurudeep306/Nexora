#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; long long t; cin >> n >> t;
    vector<long long> a(n);
    for (auto &x : a) cin >> x;
    int lo = 0, hi = n - 1;
    while (lo < hi) {
        long long s = a[lo] + a[hi];
        if (s == t) { cout << lo << " " << hi << "\n"; return 0; }
        if (s < t) lo++;            // a[lo] is too small for every partner left
        else hi--;                  // a[hi] is too big for every partner left
    }
    cout << -1 << "\n";
}
