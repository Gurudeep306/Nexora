#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    unordered_map<long long, int> cnt;
    cnt.reserve(2 * n);
    for (int i = 0; i < n; i++) { long long x; cin >> x; cnt[x]++; }
    vector<long long> r;
    for (auto& [v, c] : cnt) if (3LL * c > n) r.push_back(v);
    sort(r.begin(), r.end());
    if (r.empty()) { cout << -1 << '\n'; return 0; }
    for (size_t i = 0; i < r.size(); i++) cout << r[i] << (i + 1 < r.size() ? ' ' : '\n');
}
