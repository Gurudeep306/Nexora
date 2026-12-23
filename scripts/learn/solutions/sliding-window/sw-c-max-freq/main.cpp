#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long k;
    cin >> n >> k;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    sort(a.begin(), a.end());
    long long s = 0;
    int l = 0, best = 0;
    for (int r = 0; r < n; r++) {
        s += a[r];
        while (a[r] * (r - l + 1) - s > k) s -= a[l++];   // cost to raise a[l..r] to a[r]
        best = max(best, r - l + 1);
    }
    cout << best << '\n';
}
