#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    if (n == 1) { cout << 0 << '\n'; return 0; }
    vector<int> idx(n);
    iota(idx.begin(), idx.end(), 0);
    stable_sort(idx.begin(), idx.end(), [&](int x, int y) { return a[x] < a[y]; });
    int d = 0;
    for (int p = 0; p < n; p++) d = max(d, idx[p] - p);   // cells this value travels left
    cout << min(d + 1, n - 1) << '\n';
}
