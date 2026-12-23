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
    if (p.size() < 3) h = p;
    else {
        for (auto& q : p) {                                    // lower hull, left to right
            while (h.size() >= 2 && orient(h[h.size() - 2], h.back(), q) <= 0) h.pop_back();
            h.push_back(q);
        }
        size_t t = h.size() + 1;
        for (int i = (int)p.size() - 2; i >= 0; i--) {         // upper hull, right to left
            while (h.size() >= t && orient(h[h.size() - 2], h.back(), p[i]) <= 0) h.pop_back();
            h.push_back(p[i]);
        }
        h.pop_back();                                          // the last point repeats the first
    }
    string out = to_string(h.size()) + "\n";
    for (auto& [x, y] : h) out += to_string(x) + ' ' + to_string(y) + '\n';
    cout << out;
}
