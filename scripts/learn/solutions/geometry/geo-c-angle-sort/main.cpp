#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

bool upperHalf(ll x, ll y) { return y > 0 || (y == 0 && x > 0); }   // angle in [0°, 180°)

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<pair<ll, ll>> p(n);
    for (auto& [x, y] : p) cin >> x >> y;
    sort(p.begin(), p.end(), [](const pair<ll, ll>& a, const pair<ll, ll>& b) {
        bool ha = upperHalf(a.first, a.second), hb = upperHalf(b.first, b.second);
        if (ha != hb) return ha;                                   // the upper half comes first
        ll c = a.first * b.second - a.second * b.first;
        if (c != 0) return c > 0;                                  // b counter-clockwise from a
        return a.first * a.first + a.second * a.second < b.first * b.first + b.second * b.second;   // nearer first
    });
    string out;
    for (auto& [x, y] : p) out += to_string(x) + ' ' + to_string(y) + '\n';
    cout << out;
}
