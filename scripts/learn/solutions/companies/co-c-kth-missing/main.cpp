#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; long long k; cin >> n >> k;
    vector<long long> a(n);
    for (auto &x : a) cin >> x;
    int lo = 0, hi = n;                          // first i with a[i] - (i+1) >= k
    while (lo < hi) {
        int mid = (lo + hi) / 2;
        if (a[mid] - (mid + 1) < k) lo = mid + 1; else hi = mid;
    }
    cout << lo + k << "\n";                      // lo list values sit below the answer
}
