#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<pair<long long, int>> ev;
    for (int i = 0; i < n; i++) {
        long long s, e; cin >> s >> e;
        ev.push_back({s, +1});
        ev.push_back({e, -1});
    }
    sort(ev.begin(), ev.end());              // at equal times -1 sorts first: a room frees before reuse
    int cur = 0, best = 0;
    for (auto &[t, d] : ev) { cur += d; best = max(best, cur); }
    cout << best << "\n";
}
