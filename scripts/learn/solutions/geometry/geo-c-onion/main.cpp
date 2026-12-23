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
    vector<Pt> rest(n);
    for (auto& [x, y] : rest) cin >> x >> y;
    sort(rest.begin(), rest.end());
    rest.erase(unique(rest.begin(), rest.end()), rest.end());
    int layers = 0;
    while (!rest.empty()) {
        layers++;
        int m = rest.size();
        bool line = true;
        for (auto& q : rest) if (orient(rest[0], rest[m - 1], q) != 0) line = false;
        if (m <= 2 || line) break;                            // one line: the last layer
        vector<bool> on(m, false);
        for (int pass = 0; pass < 2; pass++) {                // lower chain, then upper chain
            vector<int> h;
            for (int s = 0; s < m; s++) {
                int i = pass == 0 ? s : m - 1 - s;
                while (h.size() >= 2 && orient(rest[h[h.size() - 2]], rest[h.back()], rest[i]) < 0) h.pop_back();   // right turn only
                h.push_back(i);
            }
            for (int i : h) on[i] = true;
        }
        vector<Pt> next;
        for (int i = 0; i < m; i++) if (!on[i]) next.push_back(rest[i]);   // stays sorted
        rest.swap(next);
    }
    cout << layers << '\n';
}
