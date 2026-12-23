#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
typedef pair<ll, ll> Pt;

ll orient(Pt a, Pt b, Pt c) { return (b.first - a.first) * (c.second - a.second) - (b.second - a.second) * (c.first - a.first); }

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<Pt> p(n);
    for (auto& [x, y] : p) cin >> x >> y;
    sort(p.begin(), p.end());
    p.erase(unique(p.begin(), p.end()), p.end());
    ll s = 0;
    if (p.size() >= 3) {
        vector<Pt> h;
        for (auto& q : p) {                                    // lower hull
            while (h.size() >= 2 && orient(h[h.size() - 2], h.back(), q) <= 0) h.pop_back();
            h.push_back(q);
        }
        size_t t = h.size() + 1;
        for (int i = (int)p.size() - 2; i >= 0; i--) {         // upper hull
            while (h.size() >= t && orient(h[h.size() - 2], h.back(), p[i]) <= 0) h.pop_back();
            h.push_back(p[i]);
        }
        h.pop_back();
        int k = h.size();
        if (k >= 3)
            for (int i = 0; i < k; i++) s += h[i].first * h[(i + 1) % k].second - h[(i + 1) % k].first * h[i].second;
    }
    cout << s / 2 << (s % 2 ? ".5" : "") << '\n';              // s ≥ 0: the hull is counter-clockwise
}
