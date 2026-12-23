#include <bits/stdc++.h>
using namespace std;

int n, d;
vector<long long> w;

int days(long long cap) {                     // greedy: fill each day as much as fits
    int used = 1; long long load = 0;
    for (long long x : w) {
        if (load + x > cap) { used++; load = 0; }
        load += x;
    }
    return used;
}

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    cin >> n >> d;
    w.resize(n);
    long long lo = 0, hi = 0;
    for (auto &x : w) { cin >> x; lo = max(lo, x); hi += x; }
    while (lo < hi) {                          // first capacity with days <= d
        long long mid = (lo + hi) / 2;
        if (days(mid) <= d) hi = mid; else lo = mid + 1;
    }
    cout << lo << "\n";
}
