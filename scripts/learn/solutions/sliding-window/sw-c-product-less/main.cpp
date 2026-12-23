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
    if (k <= 1) { cout << 0 << '\n'; return 0; }      // every product is at least 1
    long long prod = 1, count = 0;
    int l = 0;
    for (int r = 0; r < n; r++) {
        prod *= a[r];
        while (prod >= k) prod /= a[l++];
        count += r - l + 1;
    }
    cout << count << '\n';
}
