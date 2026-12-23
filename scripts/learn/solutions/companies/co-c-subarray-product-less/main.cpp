#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; long long k; cin >> n >> k;
    vector<long long> a(n);
    for (auto &x : a) cin >> x;
    long long prod = 1, ans = 0;
    int left = 0;
    for (int right = 0; right < n; right++) {
        prod *= a[right];                                 // stays below k * 1000
        while (left <= right && prod >= k) prod /= a[left++];   // shrink until the product is small
        ans += right - left + 1;                          // every start in [left, right] works
    }
    cout << ans << "\n";
}
