#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long x;
    cin >> n >> x;
    vector<long long> a(n);
    long long total = 0;
    for (auto& v : a) { cin >> v; total += v; }
    long long target = total - x;                    // the middle block we keep
    if (target < 0) { cout << -1 << '\n'; return 0; }
    long long s = 0;
    int l = 0, best = target == 0 ? 0 : -1;
    for (int r = 0; r < n; r++) {
        s += a[r];
        while (s > target && l <= r) s -= a[l++];
        if (s == target) best = max(best, r - l + 1);
    }
    cout << (best < 0 ? -1 : n - best) << '\n';
}
