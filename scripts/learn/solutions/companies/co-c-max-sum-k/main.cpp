#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, k; cin >> n >> k;
    vector<long long> a(n);
    for (auto &x : a) cin >> x;
    long long cur = 0;
    for (int i = 0; i < k; i++) cur += a[i];         // the first window
    long long best = cur;
    for (int i = k; i < n; i++) {
        cur += a[i] - a[i - k];                       // add the new value, drop the oldest
        best = max(best, cur);
    }
    cout << best << "\n";
}
