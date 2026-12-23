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
    vector<Pt> all(n);
    for (auto& [x, y] : all) cin >> x >> y;
    sort(all.begin(), all.end());
    vector<Pt> p;                     // distinct spots
    vector<int> cnt;                  // posts at each spot
    for (auto& q : all) {
        if (p.empty() || p.back() != q) { p.push_back(q); cnt.push_back(0); }
        cnt.back()++;
    }
    int m = p.size();
    bool line = true;
    for (auto& q : p) if (orient(p[0], p[m - 1], q) != 0) line = false;
    if (m <= 2 || line) { cout << n << '\n'; return 0; }   // all on one line: every post touches
    vector<bool> on(m, false);
    for (int pass = 0; pass < 2; pass++) {                // lower chain, then upper chain
        vector<int> h;
        for (int k = 0; k < m; k++) {
            int i = pass == 0 ? k : m - 1 - k;
            while (h.size() >= 2 && orient(p[h[h.size() - 2]], p[h.back()], p[i]) < 0) h.pop_back();   // right turn only
            h.push_back(i);
        }
        for (int i : h) on[i] = true;
    }
    ll total = 0;
    for (int i = 0; i < m; i++) if (on[i]) total += cnt[i];
    cout << total << '\n';
}
