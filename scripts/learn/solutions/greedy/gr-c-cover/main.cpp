#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; long long T;
    cin >> n >> T;
    vector<pair<long long,long long>> c(n);
    for (auto& [s, e] : c) cin >> s >> e;
    sort(c.begin(), c.end());                       // by start
    long long covered = 0; int used = 0; size_t k = 0;
    while (covered < T) {
        long long best = covered;
        while (k < c.size() && c[k].first <= covered) best = max(best, c[k++].second);
        if (best == covered) { cout << -1 << "\n"; return 0; }   // nothing crosses covered
        covered = best; used++;
    }
    cout << used << "\n";
}
