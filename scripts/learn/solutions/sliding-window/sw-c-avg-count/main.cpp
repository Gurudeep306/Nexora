#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    long long t;
    cin >> n >> k >> t;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    long long need = (long long)k * t, s = 0;        // average ≥ t  ⇔  sum ≥ k·t
    for (int i = 0; i < k; i++) s += a[i];
    int cnt = s >= need;
    for (int r = k; r < n; r++) {
        s += a[r] - a[r - k];
        cnt += s >= need;
    }
    cout << cnt << '\n';
}
