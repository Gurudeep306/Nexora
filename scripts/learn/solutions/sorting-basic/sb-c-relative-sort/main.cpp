#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    cin >> m;
    unordered_map<long long, int> rank;
    rank.reserve(m * 2);
    for (int i = 0; i < m; i++) { long long x; cin >> x; rank[x] = i; }
    auto r = [&](long long x) { auto it = rank.find(x); return it == rank.end() ? m : it->second; };
    vector<pair<int, long long>> keyed(n);
    for (int i = 0; i < n; i++) keyed[i] = {r(a[i]), a[i]};
    sort(keyed.begin(), keyed.end());                  // by (rank, value)
    for (int i = 0; i < n; i++) cout << keyed[i].second << (i + 1 < n ? ' ' : '\n');
}
