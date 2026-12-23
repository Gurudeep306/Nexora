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
    vector<Pt> h;
    if (p.size() >= 3) {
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
    ll best = 0;
    if (k >= 3)
        for (int i = 0; i < k; i++) {
            int m = (i + 2) % k;
            for (int step = 1; step < k - 1; step++) {
                int j = (i + step) % k;
                if (m == j) m = (m + 1) % k;
                // for the chord i–j, move m forward while the triangle grows
                while ((m + 1) % k != i && orient(h[i], h[j], h[(m + 1) % k]) >= orient(h[i], h[j], h[m])) m = (m + 1) % k;
                best = max(best, orient(h[i], h[j], h[m]));
            }
        }
    cout << best << '\n';
}
