#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long k;
    cin >> n >> k;
    unordered_map<long long, int> cnt;
    cnt.reserve(2 * n);
    for (int i = 0; i < n; i++) { long long x; cin >> x; cnt[x]++; }
    long long ans = 0;
    for (auto& [x, c] : cnt) {
        if (k == 0) ans += c >= 2;
        else ans += cnt.count(x + k) > 0;
    }
    cout << ans << '\n';
}
