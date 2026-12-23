#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    map<pair<ll, ll>, ll> cnt;
    for (int i = 0; i < n; i++) {
        ll x, y;
        cin >> x >> y;
        ll g = __gcd(llabs(x), llabs(y));
        cnt[{x / g, y / g}]++;                     // the direction, as a reduced vector
    }
    ll total = 0;
    for (auto& [d, c] : cnt) {
        auto it = cnt.find({-d.second, d.first}); // the direction 90° counter-clockwise
        if (it != cnt.end()) total += c * it->second;
    }
    cout << total << '\n';
}
