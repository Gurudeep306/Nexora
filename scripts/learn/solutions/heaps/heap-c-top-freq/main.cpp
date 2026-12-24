#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    cin >> n >> k;
    unordered_map<long long, int> cnt;
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        cnt[x]++;
    }
    // "worse first": a smaller count, or the same count and a larger value
    auto worse = [](const pair<int, long long>& x, const pair<int, long long>& y) {
        return x.first != y.first ? x.first < y.first : x.second > y.second;
    };
    // priority_queue puts the "largest" on top, so invert: the worst entry is on top
    auto cmp = [&](const pair<int, long long>& x, const pair<int, long long>& y) { return worse(y, x); };
    priority_queue<pair<int, long long>, vector<pair<int, long long>>, decltype(cmp)> h(cmp);
    for (auto [v, c] : cnt) {
        h.push({c, v});
        if ((int)h.size() > k) h.pop();              // evict the weakest
    }
    vector<pair<int, long long>> best;
    while (!h.empty()) { best.push_back(h.top()); h.pop(); }
    reverse(best.begin(), best.end());
    for (auto [c, v] : best) cout << v << " " << c << "\n";
}
