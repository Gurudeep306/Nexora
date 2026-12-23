#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long T;
    cin >> n >> T;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    int lo = 0, hi = n - 1;
    long long best = a[0] + a[1];
    bool first = true;
    while (lo < hi) {
        long long s = a[lo] + a[hi];
        long long d = llabs(s - T), bd = llabs(best - T);
        if (first || d < bd || (d == bd && s < best)) best = s, first = false;
        if (s < T) lo++;
        else if (s > T) hi--;
        else break;                                  // exact: nothing is closer
    }
    cout << best << '\n';
}
