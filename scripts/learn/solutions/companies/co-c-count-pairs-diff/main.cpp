#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; long long d; cin >> n >> d;
    unordered_map<long long, long long> cnt;
    cnt.reserve(2 * n);
    for (int i = 0; i < n; i++) { long long x; cin >> x; cnt[x]++; }
    long long ans = 0;
    for (auto &[x, c] : cnt) {
        if (d == 0) ans += c * (c - 1) / 2;              // pairs inside one group
        else {
            auto it = cnt.find(x + d);                   // count each pair from its smaller value
            if (it != cnt.end()) ans += c * it->second;
        }
    }
    cout << ans << "\n";
}
