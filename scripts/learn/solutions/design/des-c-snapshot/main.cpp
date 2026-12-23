#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q; cin >> n >> q;
    vector<vector<pair<int, long long>>> hist(n, {{-1, 0}});   // per cell: (snapshot id, value)
    int snap = 0;
    string op, out;
    while (q--) {
        cin >> op;
        if (op == "set") {
            int i; long long v; cin >> i >> v;
            if (hist[i].back().first == snap) hist[i].back().second = v;   // same snapshot: overwrite
            else hist[i].push_back({snap, v});
        } else if (op == "snap") {
            out += to_string(snap++) + "\n";
        } else {
            int i, s; cin >> i >> s;
            auto &h = hist[i];
            int lo = 0, hi = h.size();                 // first pair with id > s
            while (lo < hi) { int mid = (lo + hi) / 2; if (h[mid].first <= s) lo = mid + 1; else hi = mid; }
            out += to_string(h[lo - 1].second) + "\n";
        }
    }
    cout << (out.empty() ? "NONE\n" : out);
}
