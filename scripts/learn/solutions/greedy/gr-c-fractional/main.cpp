#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; long long W; cin >> n >> W;
    vector<pair<long long, long long>> it(n);          // (weight, value)
    for (auto& [w, v] : it) cin >> w >> v;
    sort(it.begin(), it.end(), [](auto& a, auto& b) {
        return a.second * b.first > b.second * a.first;   // higher value per kilo first
    });
    long long S = 0, p = 0, q = 1;
    for (auto [w, v] : it) {
        if (w <= W) { S += v; W -= w; continue; }      // take it whole
        if (W > 0) { p = v * W; q = w; }               // cut the last item to fit
        break;
    }
    long long num = S * q + p, g = __gcd(num, q);
    num /= g; q /= g;
    if (q == 1) cout << num << "\n"; else cout << num << "/" << q << "\n";
}
