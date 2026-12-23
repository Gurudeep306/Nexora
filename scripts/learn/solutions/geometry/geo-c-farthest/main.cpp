#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
typedef pair<ll, ll> Pt;

ll orient(Pt a, Pt b, Pt c) { return (b.first - a.first) * (c.second - a.second) - (b.second - a.second) * (c.first - a.first); }
ll dist2(Pt a, Pt b) { return (a.first - b.first) * (a.first - b.first) + (a.second - b.second) * (a.second - b.second); }

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<Pt> p(n);
    for (auto& [x, y] : p) cin >> x >> y;
    sort(p.begin(), p.end());
    p.erase(unique(p.begin(), p.end()), p.end());
    vector<Pt> h;
    if (p.size() < 3) h = p;
    else {
        for (auto& q : p) {
            while (h.size() >= 2 && orient(h[h.size() - 2], h.back(), q) <= 0) h.pop_back();
            h.push_back(q);
        }
        size_t t = h.size() + 1;
        for (int i = (int)p.size() - 2; i >= 0; i--) {
            while (h.size() >= t && orient(h[h.size() - 2], h.back(), p[i]) <= 0) h.pop_back();
            h.push_back(p[i]);
        }
        h.pop_back();
    }
    int k = h.size();
    if (k <= 2) { cout << dist2(h[0], h[k - 1]) << '\n'; return 0; }
    ll best = 0;
    for (int i = 0, j = 1; i < k; i++) {
        int i2 = (i + 1) % k;
        // move the caliper while the next corner is farther from edge i → i2
        while (orient(h[i], h[i2], h[(j + 1) % k]) > orient(h[i], h[i2], h[j])) j = (j + 1) % k;
        best = max({best, dist2(h[i], h[j]), dist2(h[i2], h[j])});
    }
    cout << best << '\n';
}
